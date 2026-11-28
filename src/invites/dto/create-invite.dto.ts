import { Type } from 'class-transformer';
import { IsDate, IsNotEmpty, IsString } from 'class-validator';
import { Invite } from '../invite.entity';

export class CreateInviteDto {
  @IsString()
  @IsNotEmpty()
  treatmentSlug: string;

  @Type(() => Date)
  @IsDate()
  appointmentAt: Date;
}

export type CreateInviteResponse = Pick<
  Invite,
  'id' | 'appointmentAt' | 'expiresAt'
> & { url: string };
