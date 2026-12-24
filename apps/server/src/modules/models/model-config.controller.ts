import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ModelConfigService } from './model-config.service';
import { CreateModelConfigDto } from './dto/create-model-config.dto';
import { UpdateModelConfigDto } from './dto/update-model-config.dto';
import { ListModelsDto } from './dto/list-models.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { isDemoAccountEmail } from '../../common/demo/demo-account';

interface CurrentUserInfo {
  id: string;
  email?: string;
}

@ApiTags('模型配置')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('model-configs')
export class ModelConfigController {
  constructor(private readonly modelConfigService: ModelConfigService) {}

  /**
   * 演示账号（同时是主人主账号）不允许管理 API Key 配置：
   * 防止访客修改 baseURL 把已保存的 Key 转发到自己的服务器，也防止误删配置导致无法对话。
   */
  private assertNotDemo(user: CurrentUserInfo) {
    if (isDemoAccountEmail(user.email)) {
      throw new ForbiddenException(
        '演示账号已锁定模型配置管理，无法新增、修改、删除或探测 API Key 配置',
      );
    }
  }

  @Post()
  @ApiOperation({ summary: '新增模型配置（API Key 加密存储）' })
  create(@CurrentUser() user: CurrentUserInfo, @Body() dto: CreateModelConfigDto) {
    this.assertNotDemo(user);
    return this.modelConfigService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: '我的模型配置列表（key 只返回掩码）' })
  list(@CurrentUser('id') userId: string) {
    return this.modelConfigService.list(userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新模型配置（不传 apiKey 则保留原 key）' })
  update(
    @CurrentUser() user: CurrentUserInfo,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateModelConfigDto,
  ) {
    this.assertNotDemo(user);
    return this.modelConfigService.update(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除模型配置' })
  remove(@CurrentUser() user: CurrentUserInfo, @Param('id', ParseUUIDPipe) id: string) {
    this.assertNotDemo(user);
    return this.modelConfigService.remove(user.id, id);
  }

  @Post('models')
  @ApiOperation({
    summary: '探测提供商模型列表（GET /models，创建传 baseURL+key / 编辑传 configId）',
  })
  listModels(@CurrentUser() user: CurrentUserInfo, @Body() dto: ListModelsDto) {
    this.assertNotDemo(user);
    return this.modelConfigService.listRemoteModels(user.id, dto);
  }

  @Post(':id/test')
  @ApiOperation({ summary: '测试连接（最小补全请求验证 key 可用）' })
  test(@CurrentUser() user: CurrentUserInfo, @Param('id', ParseUUIDPipe) id: string) {
    this.assertNotDemo(user);
    return this.modelConfigService.test(user.id, id);
  }
}
