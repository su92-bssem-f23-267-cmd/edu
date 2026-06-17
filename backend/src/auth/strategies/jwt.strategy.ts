import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

/**
 * JwtStrategy validates the access token sent in the Authorization header.
 * It extracts the JWT payload and makes it available as `request.user`.
 * Development logs are included to help verify the payload contains
 * the expected `sub` (userId), `email`, and `role` fields.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly configService: ConfigService) {
    const secret = configService.get<string>('jwt.accessSecret');
    if (!secret) {
      throw new Error('JWT access secret is not configured.');
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
      passReqToCallback: true,
    });
  }

  /**
   * Validate is called after the JWT is successfully verified.
   * We log the payload for development purposes.
   */
  async validate(req: Request, payload: any) {
    // Development logging – remove or disable in production.
    console.log('🔐 JwtStrategy payload:', {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
    });

    // Ensure required fields exist; otherwise throw.
    if (!payload.sub || !payload.email || !payload.role) {
      throw new UnauthorizedException('Invalid token payload.');
    }

    // The return value becomes request.user in guards/controllers.
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }
}
