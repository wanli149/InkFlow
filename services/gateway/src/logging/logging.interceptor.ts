import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoggingService } from './logging.service';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly loggingService: LoggingService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const contextType = context.getType();

    if (contextType === 'graphql') {
      return this.handleGraphQL(context, next, startTime);
    }

    return this.handleHTTP(context, next, startTime);
  }

  private handleGraphQL(
    context: ExecutionContext,
    next: CallHandler,
    startTime: number,
  ): Observable<any> {
    const gqlContext = GqlExecutionContext.create(context);
    const info = gqlContext.getInfo();
    const req = gqlContext.getContext().req;

    const operationName = info.fieldName;
    const operationType = info.operation.operation;
    const userId = req?.user?.id;

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          this.loggingService.logGraphQLOperation(
            operationName,
            operationType,
            duration,
            userId,
          );
        },
        error: (error) => {
          const duration = Date.now() - startTime;
          this.loggingService.logGraphQLOperation(
            operationName,
            operationType,
            duration,
            userId,
            error.message,
          );
        },
      }),
    );
  }

  private handleHTTP(
    context: ExecutionContext,
    next: CallHandler,
    startTime: number,
  ): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();

    const { method, url } = req;
    const userId = req.user?.id;

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startTime;
        const statusCode = res.statusCode;

        this.loggingService.logRequest(
          method,
          url,
          statusCode,
          duration,
          userId,
        );
      }),
    );
  }
}
