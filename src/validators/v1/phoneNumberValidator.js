import validateSchema from '~/utils/validate'
import commonHelpers from '~/helpers/commonHelpers';
import commonConstants from '~/constants/commonConstants';





// validation for normal signup
const schema = {
    type: 'object',
    properties: {

        dial_code: {
            type: "string",
            minLength: 1,
            maxLength: 5,
            errorMessage: {
                type: 'The dial code field must be a string',
                minLength: 'Dial code should have minimum 1 digits',
                maxLength: 'Dial code may have maximum 5 digits.'
            },
        },
       
        phone_number: {
            type: "string",
            minLength: 5,
            maxLength: 15,
            errorMessage: {
                type: 'The phone number field must be a string',
                minLength: 'Phone number should have minimum 5 digits.',
                maxLength: 'Phone number may have maximum 15 digits.'
            },
        },
    },

    required: [ "dial_code", "phone_number"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}






// Customer signup field validation 
export const phoneNumberValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);

    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    

   
    next();
}