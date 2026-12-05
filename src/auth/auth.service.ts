import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';

@Injectable()
export class AuthService {
  private readonly adminEmail: string;
  private readonly adminPasswordHash: string;

  constructor(
    private readonly jwtService: JwtService,
    config: ConfigService,
  ) {
    this.adminEmail = config.getOrThrow('ADMIN_EMAIL').trim().toLowerCase();
    this.adminPasswordHash = config.getOrThrow('ADMIN_PASSWORD_HASH');
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ accessToken: string }> {
    const emailMatches = this.adminEmail === email.trim().toLowerCase();
    const passwordMatches = await compare(password, this.adminPasswordHash);

    if (!emailMatches || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({ sub: 'admin' });
    return { accessToken };
  }
}
