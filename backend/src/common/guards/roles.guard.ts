import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      throw new ForbiddenException('Access denied: Authentication context not found.');
    }

    // Role could be an object relation from Prisma (e.g. { id: 1, name: 'ADMIN' }) or a string
    const roleName = user.role && typeof user.role === 'object' ? user.role.name : user.role;

    if (!roleName) {
      throw new ForbiddenException('Access denied: User role is undefined.');
    }

    const hasRole = requiredRoles.includes(roleName);
    if (!hasRole) {
      throw new ForbiddenException(`Access denied: Required roles are [${requiredRoles.join(', ')}], but user has [${roleName}].`);
    }
    return true;
  }
}
