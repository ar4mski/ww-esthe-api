import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CreateInviteDto, CreateInviteResponse } from './dto/create-invite.dto';
import { InvitesService } from './invites.service';

@Controller('clients/:clientId/invites')
export class ClientInvitesController {
  constructor(private readonly invitesService: InvitesService) {}

  @Post()
  async create(
    @Param('clientId', ParseIntPipe) clientId: number,
    @Body() dto: CreateInviteDto,
  ): Promise<CreateInviteResponse> {
    const { treatmentSlug, appointmentAt, visitType } = dto;
    const { url, invite } = await this.invitesService.createForClient(
      clientId,
      treatmentSlug,
      appointmentAt,
      visitType ?? null,
    );

    return {
      url,
      id: invite.id,
      appointmentAt: invite.appointmentAt,
      expiresAt: invite.expiresAt,
      visitType: invite.visitType,
    };
  }
}
