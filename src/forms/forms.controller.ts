import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { CardsService } from '../cards/cards.service';
import { InvitesService } from '../invites/invites.service';
import { QuestionnairesService } from '../questionnaires/questionnaires.service';
import { SubmitFormDto } from './dto/submit-form.dto';
import { VerifyBirthDateDto } from './dto/verify-birth-date.dto';
import { InviteFormResponse, SubmitFormResponse } from './types';

// Public endpoints used by the client's form page (no login).
@Controller('forms')
export class FormsController {
  constructor(
    private readonly invitesService: InvitesService,
    private readonly questionnairesService: QuestionnairesService,
    private readonly cardsService: CardsService,
  ) {}

  @Get(':token')
  async findOne(@Param('token') token: string): Promise<InviteFormResponse> {
    const invite = await this.invitesService.findActiveByToken(token);

    const { client, treatment, appointmentAt } = invite;

    const [questionnaire, consents] = await Promise.all([
      this.questionnairesService.findLatestVersion(treatment.questionnaireId),
      this.questionnairesService.findLatestConsents(treatment.questionnaireId),
    ]);

    return {
      clientFirstName: client.firstName,
      treatment: { slug: treatment.slug, name: treatment.name },
      appointmentAt: appointmentAt,
      requiresVerification: client.birthDate !== null,
      questionnaire: {
        id: questionnaire.id,
        sections: questionnaire.clientForm.sections,
      },
      consents: consents.map((consent) => ({
        id: consent.id,
        code: consent.consentType.code,
        name: consent.consentType.name,
        content: consent.content,
        required: consent.consentType.required,
      })),
    };
  }

  // 204 on success; 403 wrong date, 429 too many attempts, 400 for a new client.
  @Post(':token/verify')
  @HttpCode(HttpStatus.NO_CONTENT)
  async verify(
    @Param('token') token: string,
    @Body() dto: VerifyBirthDateDto,
  ): Promise<void> {
    await this.invitesService.verifyBirthDate(token, dto.birthDate);
  }

  @Post(':token')
  async submit(
    @Param('token') token: string,
    @Body() dto: SubmitFormDto,
  ): Promise<SubmitFormResponse> {
    const card = await this.cardsService.submitForm(token, dto);

    return {
      cardId: card.id,
    };
  }
}
