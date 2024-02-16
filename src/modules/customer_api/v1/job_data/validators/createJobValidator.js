import validateSchema from '~/utils/validate'

/** create schema for create job api */
const schema = {
    type: "object",
    properties: {
        category_id: {
            type: "string",
            errorMessage: {
                type: 'The category id field must be a string',
            },
        },

        source_location: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The source location field must be a string',
                minLength: 'Source location should have minimum 2 characters',
            },
           
        },
        
        source_latitude: {
            type: "string",
            pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
            errorMessage: {
                type: 'The source latitude field must be a string',
                pattern: 'Source latitude not valid '

            },
           
        },

        source_longitude: {
            type: "string",
            pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
            errorMessage: {
                type: 'The source longitude field must be a string',
                pattern: 'Source longitude not valid '

            },
           
        },
        source_floor_id: {
            type: "string",
            errorMessage: {
                type: 'The source floor id field must be a string',
            },
           
        },
        is_source_lift: {
            type: "boolean",
            errorMessage: {
                type: 'The source lift field must be a boolean',
            },
           
        },

        destination_location: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The  destination location field must be a string',
                minLength: 'Destination location should have minimum 2 characters',
            },
           
        },


        destination_latitude: {
            type: "string",
            pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
            errorMessage: {
                type: 'The destination latitude field must be a string',
                pattern: 'Destination latitude not valid '

            },
           
        },

        destination_longitude: {
            type: "string",
            pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
            errorMessage: {
                type: 'The destination longitude field must be a string',
                pattern: 'Destination longitude not valid '

            },
           
        },

        destination_floor_id: {
            type: "string",
            errorMessage: {
                type: 'The destination floor id field must be a string',
            },
           
        },
        
        is_destination_lift: {
            type: "boolean",
            errorMessage: {
                type: 'The destination lift field must be a boolean',
            },
           
        },

        /** category json validation pending json formate  */




        vehicle_type_id: {
            type: "string",
            errorMessage: {
                type: 'The vehicle type id field must be a string',
            },
           
        },

        availability_date: {
            type: "string",
            format: "date",
            errorMessage: {
                type: 'The availability date field must be a string',
                format: 'The availability date field must match format YYYY-MM-DD'
            },
           
        },

        availability_time: {
            type: "string",
            format :"time",
            errorMessage: {
                type: 'The availability time field must be a string',
                format: 'The availability time field must match format h:m:s'

            },
        },

        estimated_arrival_time: {
            type: "string",
            minLength : 1,
            maxLength : 20,
            errorMessage: {
                type: 'The estimated arrival time field must be a string',
                minLength: 'Estimated arrival time should have minimum 1 characters.',
                maxLength: 'Estimated arrival time may have maximum 20 characters.'
            
            },
        },

        is_packing: {
            type: "boolean",
            errorMessage: {
                type: 'The packing field must be a boolean',
            },
           
        },

        driver_id: {
            type: "string",
            errorMessage: {
                type: 'The driver id field must be a string',
            },
           
        },

    },
    required: ["category_id", "source_location", "source_latitude","source_longitude", "source_floor_id", "is_source_lift","destination_location", "destination_latitude","destination_longitude", "destination_floor_id","is_destination_lift", "vehicle_type_id","availability_date","availability_time","estimated_arrival_time","is_packing","driver_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true  */
}

/** Create job validation  */
export const createJobValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    /** Check if isvalid status false return validation response */

    if (!isValid.status) {
        /** Return response */
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}