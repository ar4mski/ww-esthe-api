import {
  BadRequestException,
  ForbiddenException,
  GoneException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, LessThan, Repository } from 'typeorm';
import { ClientsService } from '../clients/clients.service';
import { TreatmentsService } from '../treatments/treatments.service';
import { Invite } from './invite.entity';
import { generateToken, hashToken } from './token';
import { VisitType } from './types';

const LINK_VALID_AFTER_APPOINTMENT_MS = 24 * 60 * 60 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;

@Injectable()
export class InvitesService {
  private readonly formBaseUrl: string;

  constructor(
    @InjectRepository(Invite)
    private readonly invitesRepository: Repository<Invite>,
    private readonly clientsService: ClientsService,
    private readonly treatmentsService: TreatmentsService,
    private readonly dataSource: DataSource,
    config: ConfigService,
  ) {
    this.formBaseUrl = config.getOrThrow<string>('FORM_BASE_URL');
  }

  async createForClient(
    clientId: number,
    treatmentSlug: string,
    appointmentAt: Date,
    visitType: VisitType | null = null,
  ): Promise<{ url: string; invite: Invite }> {
    if (appointmentAt.getTime() < Date.now()) {
      throw new BadRequestException('Appointment date must be in the future');
    }

    const [, treatment] = await Promise.all([
      this.clientsService.findOne(clientId),
      this.treatmentsService.findOne(treatmentSlug),
    ]);

    if (treatment.hasVisitType && !visitType) {
      throw new BadRequestException(
        'Visit type is required for this treatment',
      );
    }

    if (!treatment.hasVisitType && visitType) {
      throw new BadRequestException('This treatment has no visit types');
    }

    const token = generateToken();

    const invite = await this.dataSource.transaction(async (manager) => {
      const invitesRepository = manager.getRepository(Invite);

      await invitesRepository.update(
        {
          clientId,
          treatmentId: treatment.id,
          usedAt: IsNull(),
          revokedAt: IsNull(),
        },
        { revokedAt: new Date() },
      );

      const newInvite = invitesRepository.create({
        clientId,
        treatmentId: treatment.id,
        tokenHash: hashToken(token),
        appointmentAt,
        visitType,
        expiresAt: new Date(
          appointmentAt.getTime() + LINK_VALID_AFTER_APPOINTMENT_MS,
        ),
      });

      return invitesRepository.save(newInvite);
    });

    return { url: `${this.formBaseUrl}/${token}`, invite };
  }

  async findActiveByToken(token: string): Promise<Invite> {
    const invite = await this.invitesRepository.findOne({
      where: { tokenHash: hashToken(token) },
      relations: { client: true, treatment: true },
    });

    if (!invite) {
      throw new NotFoundException();
    }

    if (invite.usedAt) {
      throw new GoneException({
        message: 'Invite already used',
        reason: 'used',
      });
    }

    if (invite.revokedAt) {
      throw new GoneException({ message: 'Invite revoked', reason: 'revoked' });
    }

    if (invite.expiresAt < new Date()) {
      throw new GoneException({ message: 'Invite expired', reason: 'expired' });
    }

    return invite;
  }

  async verifyBirthDate(token: string, birthDate: string) {
    const invite = await this.findActiveByToken(token);

    if (!invite.client.birthDate) {
      throw new BadRequestException('Verification not required');
    }

    const { affected } = await this.invitesRepository.increment(
      { id: invite.id, verifyAttempts: LessThan(MAX_VERIFY_ATTEMPTS) },
      'verifyAttempts',
      1,
    );

    if (affected === 0) {
      throw new HttpException(
        'Too many verification attempts',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (invite.client.birthDate !== birthDate) {
      throw new ForbiddenException('Provided birth date does not match');
    }

    await this.invitesRepository.update(
      { id: invite.id },
      { verifyAttempts: 0 },
    );
  }
}
