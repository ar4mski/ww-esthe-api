import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { InviteFormResponse } from './dto/invite-form.response';
import { VerifyBirthDateDto } from './dto/verify-birth-date.dto';
import { InvitesService } from './invites.service';

// Public endpoints used by the client's form page (no login).
@Controller('forms')
export class FormsController {
  constructor(private readonly invitesService: InvitesService) {}

  @Get(':token')
  async findOne(@Param('token') token: string): Promise<InviteFormResponse> {
    const invite = await this.invitesService.findActiveByToken(token);

    return {
      clientFirstName: invite.client.firstName,
      treatment: { slug: invite.treatment.slug, name: invite.treatment.name },
      appointmentAt: invite.appointmentAt,
      requiresVerification: invite.client.birthDate !== null,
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
}
