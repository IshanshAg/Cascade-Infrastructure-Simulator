export function notFound(req, res) {
    return res.status(404).json({
        success: false,
        error: {
            code: "NOT_FOUND",
            message: "Requested resource not found."
        }
    });
}

export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            error: {
                code: "INVALID_JSON",
                message: "Malformed JSON request."
            }
        });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            error: {
                code: "PAYLOAD_TOO_LARGE",
                message: "Request payload is too large."
            }
        });
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            error: {
                code: "INVALID_ID",
                message: "Invalid resource identifier."
            }
        });
    }

    if (err.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            error: {
                code: "VALIDATION_ERROR",
                message: "Invalid database document."
            }
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            error: {
                code: "DUPLICATE_RESOURCE",
                message: "Resource already exists."
            }
        });
    }

    const statusCode =
        Number.isInteger(err.statusCode) &&
        err.statusCode >= 400 &&
        err.statusCode <= 599
            ? err.statusCode
            : 500;

    if (statusCode >= 500) {
        console.error({
            method: req.method,
            errorName: err.name,
            statusCode
        });
    }

    return res.status(statusCode).json({
        success: false,

        error: {
            code: statusCode >= 500
                ? "INTERNAL_SERVER_ERROR"
                : err.code || "REQUEST_ERROR",

            message: statusCode >= 500
                ? "An unexpected server error occurred."
                : err.message
        }
    });
}