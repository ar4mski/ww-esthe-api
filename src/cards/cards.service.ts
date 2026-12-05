import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
  Injectable,
} from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
import { Client } from '../clients/client.entity';
import { SubmitFormDto } from '../forms/dto/submit-form.dto';
import { Invite } from '../invites/invite.entity';
import { InvitesService } from '../invites/invites.service';
import { QuestionnairesService } from '../questionnaires/questionnaires.service';
import { isAdult } from './age';
import { SignedConsent } from './signed-consent.entity';
import { TreatmentCard } from './treatment-card.entity';

@Injectable()
export class CardsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly invitesService: InvitesService,
    private readonly questionnairesService: QuestionnairesService,
  ) {}

  async submitForm(token: string, dto: SubmitFormDto): Promise<TreatmentCard> {
    const { birthDate, questionnaire, signature, consents: userConsents } = dto;

    const invite = await this.invitesService.findActiveByToken(token);
    const { client, treatment } = invite;

    // new client
    if (!client.birthDate && !dto.birthDate) {
      throw new BadRequestException('Birth date is required for a new client');
    }

    // returning client with new birth date
    if (client.birthDate && dto.birthDate) {
      throw new BadRequestException(
        'Birth date must not be sent for a returning client',
      );
    }

    // returning client - must verify birth date first
    if (client.birthDate && !dto.birthDate) {
      throw new ForbiddenException('Birth date verification is required');
    }

    if (!isAdult(birthDate, invite.appointmentAt)) {
      throw new BadRequestException('Client must be an adult');
    }

    const latestQuestionnaire =
      await this.questionnairesService.findLatestVersion(
        treatment.questionnaireId,
      );

    if (latestQuestionnaire.id !== questionnaire.id) {
      throw new ConflictException('The form has changed, please reload it');
    }

    const latestConsents = await this.questionnairesService.findLatestConsents(
      treatment.questionnaireId,
    );

    const userDecisions = new Map(
      userConsents.map(({ id, accepted }) => [id, accepted]),
    );

    for (const { id, consentType } of latestConsents) {
      if (!userDecisions.has(id)) {
        throw new BadRequestException(
          `No decision for consent "${consentType.name}"`,
        );
      }

      if (consentType.required && !userDecisions.get(id)) {
        throw new BadRequestException(
          `Consent "${consentType.name}" is required`,
        );
      }
    }

    for (const userConsent of userConsents) {
      if (!latestConsents.find(({ id }) => id === userConsent.id)) {
        throw new BadRequestException(
          `Consent version ${userConsent.id} is not part of this form`,
        );
      }
    }

    const card = await this.dataSource.transaction(async (manager) => {
      // TODO: lock the invite row and re-check it inside the transaction
      const clientsRepository = manager.getRepository(Client);
      const invitesRepository = manager.getRepository(Invite);
      const cardsRepository = manager.getRepository(TreatmentCard);
      const signedConsentsRepository = manager.getRepository(SignedConsent);

      if (birthDate) {
        await clientsRepository.update({ id: client.id }, { birthDate });
      }

      await invitesRepository.update({ id: invite.id }, { usedAt: new Date() });

      const card = cardsRepository.create({
        inviteId: invite.id,
        clientId: client.id,
        treatmentId: treatment.id,
        questionnaireVersionId: questionnaire.id,
        answers: questionnaire.answers,
        signature,
      });
      try {
        const { id: cardId } = await cardsRepository.save(card);
        const consents = latestConsents.map(({ id }) => ({
          cardId,
          accepted: userDecisions.get(id),
          consentVersionId: id,
        }));
        await signedConsentsRepository.save(consents);

        return card;
      } catch (error) {
        if (
          error instanceof QueryFailedError &&
          (error.driverError as { code?: string }).code === '23505'
        ) {
          throw new GoneException({
            message: 'Invite already used',
            reason: 'used',
          });
        }

        throw error;
      }
    });

    return card;
  }
}
