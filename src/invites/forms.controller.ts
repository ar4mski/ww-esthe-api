import { Controller, Get, Param } from '@nestjs/common';
import { InviteFormResponse } from './dto/invite-form.response';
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
}
