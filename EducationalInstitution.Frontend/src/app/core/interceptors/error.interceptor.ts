import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'Ha ocurrido un error inesperado';

        if (error.error instanceof ErrorEvent) {
          errorMessage = error.error.message;
        } else {
          switch (error.status) {
            case 400:
              errorMessage = 'Solicitud incorrecta. Verifique los datos enviados.';
              break;
            case 401:
              errorMessage = 'No autorizado. Verifique sus credenciales.';
              break;
            case 403:
              errorMessage = 'Prohibido. No tiene permisos para realizar esta acción.';
              break;
            case 404:
              errorMessage = 'Recurso no encontrado.';
              break;
            case 409:
              errorMessage = 'Conflicto. El recurso ya existe o no se puede procesar.';
              break;
            case 422:
              errorMessage = 'Datos de entrada no válidos.';
              break;
            case 500:
              errorMessage = 'Error interno del servidor.';
              break;
            default:
              if (error.error?.message) {
                errorMessage = error.error.message;
              }
          }
        }

        console.error('HTTP Error:', {
          status: error.status,
          message: errorMessage,
          error: error.error
        });

        return throwError(() => ({ ...error, userMessage: errorMessage }));
      })
    );
  }
}
