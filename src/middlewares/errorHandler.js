import {
    ReasonPhrases,
    StatusCodes,
    getReasonPhrase,
    getStatusCode,
} from 'http-status-codes';

/**
 * Error response middleware for 404 not found.
 *
 * @param {Object} req
 * @param {Object} res
 */
export const notFound = function (req, res) {

    // Check if the request URL matches and the method is not DELETE
    if ((req.url === "/customer-api/v1/delete-account" || req.url === "/driver-api/v1/delete-account") && req.method !== "DELETE") {

        const responseObj = {
            message: getReasonPhrase(StatusCodes.METHOD_NOT_ALLOWED),
        };
        return res.status(StatusCodes.METHOD_NOT_ALLOWED).json(responseObj);
    }

    // Default not found response
    const responseObj = {
        message: getReasonPhrase(StatusCodes.NOT_FOUND),
    };
    return res.status(StatusCodes.NOT_FOUND).json(responseObj);
};