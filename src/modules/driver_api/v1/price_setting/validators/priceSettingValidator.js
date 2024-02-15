import validateSchema from '~/utils/validate'

// create schema for request save price setting api
const schema = {
    type: 'object',
    properties: {
        price_setting: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    vehicle_type_id: {
                        type: "string",
                        minLength: 1,
                        errorMessage: {
                            type: "The vehicle type id field must be a string",
                            minLength: "Must have required property vehicle type id"
                        }
                    },
                    price_type: {
                        enum: ["miles_before_running_mileage", "arrvival_running_milleage", "milleage", "out_of_hours_charge", "stoppage", "no_help_required", "driver_assistance", "driver_helper", "driver_2_helper", "stair_charge", "packing_price"],
                        errorMessage: {
                            type: "Price type should be string"
                        }
                    },
                    price_value: {
                        type: "number",
                        minimum: 0.00, // Set a minimum value greater than 0
                        errorMessage: {
                            type: "The price value field must be a number",
                            minimum: "Price value field must be greater than 0 or 0",
                        },
                    },
                },
                required: ["vehicle_type_id", "price_type", "price_value"],
                errorMessage: {
                    required: {
                        vehicle_type_id: "Vehicle typ id is required",
                        price_type: "Price type is required",
                        price_value: "Price value is required"
                    }
                }
            }
        }
    },
    required: ["price_setting"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true, 
    // "allowUnionTypes": true
}

// save price setting field validation 
export const priceSettingValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}