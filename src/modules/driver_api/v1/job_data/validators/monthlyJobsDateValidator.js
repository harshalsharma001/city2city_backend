import validateSchema from '~/utils/validate'

// create schema for request changeNotiStatus api
const schema = {
    type: "object",
    properties: {
        month: {
            type: "integer",
            minimum: 1,
            maximum: 12,
            errorMessage: {
                type: 'Month field must be a integer',
                minimum: "Please enter a valid month",
                maximum: "Please enter a valid month"
            }
        },
        year: {
            type: "integer",
            minimum: 1000,
            maximum: 9999,
            errorMessage: {
                type: "Year should be an integer",
                minimum: "Year should be greater than or equal to 1000",
                maximum: "Year should be less than or equal to 9999"
            }
        }
    },

    required: ["month", "year"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// monthly jobs date field validation
export const monthlyJobsDateValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}