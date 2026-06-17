import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export type CurrentAdminPayload = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

type RequestWithAdmin = {
  admin?: CurrentAdminPayload;
};

export const CurrentAdmin = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<RequestWithAdmin>();
    return request.admin;
  },
);
