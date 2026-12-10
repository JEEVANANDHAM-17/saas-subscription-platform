package com.saas.subscription.common.exception;

import com.saas.subscription.common.dto.ApiResponse;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.net.http.HttpResponse;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

/**
 * Catches exceptions that escape controllers so they are turned into a response here,
 * instead of propagating out of DispatcherServlet and triggering an internal /error forward
 * that Spring Security's authorization rules would then reject as unauthenticated.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

//    @ExceptionHandler(DataIntegrityViolationException.class)
//    public ResponseEntity<ApiResponse<String>> handleDataIntegrityViolation(DataIntegrityViolationException exception)
//    {
//        return ResponseEntity.status(HttpStatus.CONFLICT)
//                .body(new ApiResponse<>(HttpStatus.CONFLICT.value(), "A record with the same unique value already exists"));
//    }

//     Now I think just 1 common handler that throws error without Exploiting the stack-trace is better

//    for the above request
    /*
        TODO: lets push the stack trace in a file so that even with query param can't get the stack trace from the api request
        TODO: I think that's nuts since nothin is exposed to outsiders than the response that I send... damn that's cool (I know that's basic...)

     */

//    @ExceptionHandler(MethodArgumentNotValidException.class)
//    public ResponseEntity<ApiResponse<String>> handleRequestValidation(MethodArgumentNotValidException exception)
//    {
//        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
//                .body(new)
//    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<String>> handleUnexpected(Exception exception, HttpServletRequest request)
    {
        if (exception instanceof ErrorResponse error)
        {
            var status = error.getStatusCode();
            String message = error.getBody().getDetail();

            if (exception instanceof MethodArgumentNotValidException validation)
            {
                message = validation.getBindingResult().getFieldErrors().stream()
                        .map(field -> field.getField() + ": " + field.getDefaultMessage())
                        .collect(Collectors.joining(", "));
            }

            return ResponseEntity.status(status)
                    .body(new ApiResponse<>(status.value(), message));
        }

        String message = HttpStatus.INTERNAL_SERVER_ERROR.getReasonPhrase();
        String stackTrace = request.getParameter("stacktrace");
        if(Boolean.parseBoolean(stackTrace))
        {
            message = exception.getMessage();
        }

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ApiResponse<>(500, message));
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<ApiResponse<String>> handleNotFound(NoSuchElementException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ApiResponse<>(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.getReasonPhrase()));
    }
}
