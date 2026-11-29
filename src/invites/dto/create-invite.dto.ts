import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { Invite } from '../invite.entity';
import { VisitType } from '../types';

export class CreateInviteDto {
  @IsString()
  @IsNotEmpty()
  treatmentSlug: string;

  @Type(() => Date)
  @IsDate()
  appointmentAt: Date;

  // Required for treatments with visit types (permanent makeup), forbidden otherwise.
  @IsOptional()
  @IsEnum(VisitType)
  visitType?: VisitType;
}

export type CreateInviteResponse = Pick<
  Invite,
  'id' | 'appointmentAt' | 'expiresAt' | 'visitType'
> & { url: string };
