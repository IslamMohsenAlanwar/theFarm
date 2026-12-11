import { inject, Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpHeaders,
  HttpResponse,
  HttpContextToken,
} from '@angular/common/http';

import {
  catchError,
  Observable,
  of,
  tap,
  throwError,
} from 'rxjs';

import { BaseService } from 'src/app/Shared/Services/base.service';

export const EMPTY_ON_NOT_FOUND_MESSAGE = new HttpContextToken<string | null>(() => null);

@Injectable()
export class HttpRequestsInterceptor implements HttpInterceptor {

  constructor() {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {

    let authRequest = request;

    const baseService = inject(BaseService);

    if (localStorage.getItem('token')) {
      authRequest = request.clone({
        headers: new HttpHeaders({
          Authorization:
            'Bearer ' + localStorage.getItem('token'),
        }),
      });
    }

    return next.handle(authRequest).pipe(

      tap((event: HttpEvent<any>) => {

        // نتعامل فقط مع الـ Final HTTP Response
        if (event instanceof HttpResponse) {

          if (event.body?.isSuccess === false) {

            const message =
              event.body?.message ||
              event.body?.errors?.[0]?.message ||
              'حدث خطأ، من فضلك حاول مرة أخرى';

            baseService.setFailureMessage(message);
            baseService.showFaildMessageDailoge();
          }
        }

      }),

      catchError((error: any) => {

        const emptyMessage = request.context.get(EMPTY_ON_NOT_FOUND_MESSAGE);
        if (emptyMessage && error.status === 404 && error.error === emptyMessage) {
          return of(new HttpResponse({ body: null }));
        }

        console.log('HTTP ERROR:', error);
        console.log('STATUS:', error.status);
        console.log('ERROR BODY:', error.error);

        let message =
          'يبدو أنه قد حدث خطأ ما، من فضلك أعد المحاولة مجددًا';

        // =========================
        // 400 Bad Request
        // =========================

        if (error.status === 400) {

          // الحالة بتاعت WarehouseMovements
          // { "message": "الصنف غير موجود..." }

          if (error.error?.message) {

            message = error.error.message;

          }

          // Validation Errors
          else if (error.error?.errors) {

            if (Array.isArray(error.error.errors)) {

              message =
                error.error.errors[0]?.message ||
                message;

            } else {

              const errors =
                Object.entries(error.error.errors);

              if (errors.length > 0) {

                const firstError: any = errors[0];

                message =
                  firstError[0] +
                  ' : ' +
                  firstError[1][0];
              }
            }

          }

          // لو Backend رجع String
          else if (typeof error.error === 'string') {

            message = error.error;

          }

        }

        // =========================
        // 401 Unauthorized
        // =========================

        else if (error.status === 401) {

          message =
            'غير مصرح لك بتنفيذ هذه العملية';

        }

        // =========================
        // باقي الأخطاء
        // =========================

        else {

          if (error.error?.message) {
            message = error.error.message;
          }

        }

        // مهم: الرسالة الأول
        baseService.setFailureMessage(message);

        // بعدين نظهر الـ Dialog
        baseService.showFaildMessageDailoge();

        return throwError(() => error);
      })
    );
  }
}
