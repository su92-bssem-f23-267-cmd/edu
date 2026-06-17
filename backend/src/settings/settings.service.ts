import { Injectable, OnModuleInit, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../common/cache/cache.service';

@Injectable()
export class SettingsService implements OnModuleInit {
  private readonly CACHE_PREFIX = 'setting:';

  constructor(
    private readonly prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {}

  async onModuleInit() {
    const defaults = [
      { key: 'SCHOOL_NAME', value: 'Tution-Master Academy', description: 'The official name of the school or institute.' },
      { key: 'ACADEMIC_YEAR', value: '2026-2027', description: 'The current active academic year.' },
      { key: 'ALLOW_PARENT_REGISTRATION', value: 'true', description: 'Whether parents can self-register on the platform.' },
      { key: 'THEME', value: 'dark', description: 'Default system UI theme (light / dark / glass).' },
    ];

    for (const item of defaults) {
      await this.prisma.setting.upsert({
        where: { key: item.key },
        update: {},
        create: {
          key: item.key,
          value: item.value,
          description: item.description,
        },
      });
    }
  }

  async findAll() {
    return this.prisma.setting.findMany();
  }

  async getSetting(key: string, defaultValue = ''): Promise<string> {
    const cacheKey = `${this.CACHE_PREFIX}${key}`;
    const cached = await this.cacheService.get<string>(cacheKey);
    if (cached !== null) {
      return cached;
    }

    const dbSetting = await this.prisma.setting.findUnique({
      where: { key },
    });

    const val = dbSetting ? dbSetting.value : defaultValue;
    await this.cacheService.set(cacheKey, val, 3600); // Cache setting for 1 hour
    return val;
  }

  async update(key: string, value: string) {
    const setting = await this.prisma.setting.findUnique({
      where: { key },
    });

    if (!setting) {
      throw new NotFoundException(`Setting with key "${key}" not found.`);
    }

    const updated = await this.prisma.setting.update({
      where: { key },
      data: { value },
    });

    // Invalidate setting cache
    const cacheKey = `${this.CACHE_PREFIX}${key}`;
    await this.cacheService.set(cacheKey, value, 3600);

    return updated;
  }
}
