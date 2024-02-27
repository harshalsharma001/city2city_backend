import validateSchema from '~/utils/validate'

// create schema for request save-vehicle api
const schema = {
    type: 'object',
    properties: {
        licence_plate_number: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The lincense plate number type field must be a string',
                minLength: 'Lincense plate number should have minimum 2 characters',
                maxLength: 'Lincense plate number may have maximum 50 characters.'
            },
        },
        vehicle_type_id: {
            type: "string",
            errorMessage: {
                type: 'The vehicle type id field must be a string',
            },
        },
        vehicle_colour_id: {
            type: "string",
            errorMessage: {
                type: 'The vehicle colour should be an string',
            },
        },
        vehicle_year: {
            "type": "integer",
            "minimum": 1000,
            "maximum": 9999,
            "errorMessage": {
                "type": "Vehicle year should be an integer",
                "minimum": "Vehicle year should be greater than or equal to 1000",
                "maximum": "Vehicle year should be less than or equal to 9999"
            }
        },
        vehicle_description: {
            type: "string",
            minLength: 2,
            maxLength: 300,
            errorMessage: {
                type: 'The description field must be a string',
                minLength: 'Description should have minimum 2 characters.',
                maxLength: 'Description may have maximum 300 characters.'
            }
        },
    },

    required: ["licence_plate_number","vehicle_type_id","vehicle_colour_id","vehicle_year","vehicle_description"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// save/update vehicle data field validation
export const vehicleValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}