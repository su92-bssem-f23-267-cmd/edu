import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { GlobalSearchDto } from './dto/global-search.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Global Search')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: 'Global search across academic and financial databases (RBAC filtered)' })
  @ApiResponse({ status: 200, description: 'Search results returned successfully.' })
  globalSearch(@Query() query: GlobalSearchDto, @CurrentUser() user: any) {
    return this.searchService.globalSearch(query, user);
  }
}
