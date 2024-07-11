import validateSchema from '~/utils/validate'
import commonHelpers from '~/helpers/commonHelpers';

/** create schema for create job api */
const schema = {
    type: "object",
    properties: {
        category_type_id: {
            type: "string",
            errorMessage: {
                type: 'The category type id field must be a string',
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

        source_city: {
            type: "string",
            minLength: 2,
            maxLength: 25,
            errorMessage: {
                type: 'The source city field must be a string',
                minLength: 'Source city should have minimum 2 characters',
                maxLength: 'Source city should have maximum 25 characters',
            },

        },

        source_postal_code: {
            type: "string",
            minLength: 2,
            maxLength: 25,
            errorMessage: {
                type: 'The source postal code field must be a string',
                minLength: 'Source postal code should have minimum 2 characters',
                maxLength: 'Source postal code should have maximum 25 characters',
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

        destination_city: {
            type: "string",
            minLength: 2,
            maxLength: 25,
            errorMessage: {
                type: 'The destination city field must be a string',
                minLength: 'Destination city should have minimum 2 characters',
                maxLength: 'Destination city should have maximum 25 characters',
            },

        },

        destination_postal_code: {
            type: "string",
            minLength: 2,
            maxLength: 25,
            errorMessage: {
                type: 'The destination postal code field must be a string',
                minLength: 'Destination postal code should have minimum 2 characters',
                maxLength: 'Destination postal code should have maximum 25 characters',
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
        category_json: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    category_id: {
                        type: "string",
                        errorMessage: {
                            type: 'The category id field must be a string',
                        },
                    },
                    item_id: {
                        type: "string",
                        errorMessage: {
                            type: 'The item id field must be a string',
                        },
                    },
                    is_custom_item: {
                        type: "string",
                        errorMessage: {
                            type: 'The is_custom_item field must be a string',
                        },
                    },
                    item_name: {
                        type: "string",
                        errorMessage: {
                            type: 'The item id field must be a string',
                        },
                    },

                    quantity: {
                        type: "string",
                        errorMessage: {
                            type: "The quantity field must be a integer"
                        }
                    },

                    width: {
                        type: "string",
                        errorMessage: {
                            type: "Width is not valid "
                        }
                    },
                    height: {
                        type: "string",
                        errorMessage: {
                            type: "Height is not valid "
                        }
                    },

                    depth: {
                        type: "string",
                        errorMessage: {
                            type: "Depth is not valid "
                        }
                    },
                    unit_id: {
                        type: "string",
                        errorMessage: {
                            type: 'The unit id field must be a string',
                        },
                    },
                    estimated_weight: {
                        type: "string",
                        errorMessage: {
                            type: "Estimated weight is not valid "
                        }
                    },
                    estimated_weight_unit_id: {
                        type: "string",
                        errorMessage: {
                            type: 'The estimated weight unit id field must be a string',
                        },
                    },
                },

                required: ["is_custom_item", "quantity", "width", "height", "depth", "unit_id", "estimated_weight", "estimated_weight_unit_id"],
                if: {
                    properties: { is_custom_item: { const: "1" } }
                },
                then: {
                    required: ["item_name"]
                },
                else: {
                    required: ["category_id", "item_id"]
                }

            },
            errorMessage: {
                type: "Category has invalid json format"
            }
        },


        vehicle_type_id: {
            type: "string",
            errorMessage: {
                type: 'The vehicle type id field must be a string',
            },

        },


        helper_id: {
            type: "string",
            errorMessage: {
                type: 'The helper id field must be a string',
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
            format: "time",
            errorMessage: {
                type: 'The availability time field must be a string',
                format: 'The availability time field must match format HH:mm:ss'

            },
        },

        estimated_time: {
            type: "string",
            minLength: 1,
            maxLength: 20,
            errorMessage: {
                type: 'The estimated time field must be a string',
                minLength: 'Estimated time should have minimum 1 characters.',
                maxLength: 'Estimated time may have maximum 20 characters.'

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

        customer_id: {
            type: "string",
            errorMessage: {
                type: 'The customer id field must be a string',
            },

        },

        amount: {
            type: "number",
            // maximum: 1000000, // Maximum value allowed for the amount (adjust as needed)
            errorMessage: {
                type: 'The amount field must be a number',
            },
        },
        total_distance: {
            type: "number",
            errorMessage: {
                type: 'The total distance field must be a required',

            }
        },
        custom_job: {
            type: "boolean",
            errorMessage: {
                type: 'Is custom job field must be a boolean',
            },

        },
        commission: {
            type: "number",
            maximum: 100,
            minimum: 0,
            errorMessage: {
                type: 'The commission field must be a number',
                maximum: 'Commission can not be greater then 100',
                minimum: 'Commission can not be less then 0',
            },
        },
        multiple_driver_id: {
            type: "string",
            errorMessage: {
                type: 'The multiple driver id field must be a string',
            },

        },
    },

    if: {
        properties: {
            category_type_id: { "const": 'mbk5ez' }
        },
    },
    then: {
        required: ["source_property_type_id", "destination_property_type_id"]
    },

    // if: {
    //     properties: {
    //         custom_job: { "const": true }
    //     },
    // },
    // then: {
    //     required: ["multiple_driver_id", "commission", "amount"]
    // },

    // if: {
    //     properties: {
    //         custom_job: { "const": false }
    //     },
    // },
    // then: {
    //     required: ["driver_id"]
    // },

    required: ["category_type_id", "source_location", "source_latitude", "source_longitude", "destination_location", "destination_latitude", "destination_longitude", "category_json", "vehicle_type_id", "helper_id", "availability_date", "availability_time", "estimated_time", "is_packing", "total_distance"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true  */
}



const addStopSchema = {
    type: 'object',
    properties: {
        add_stop: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    location: {
                        type: "string",
                        minLength: 2,
                        errorMessage: {
                            type: 'The location field must be a string',
                            minLength: 'Location should have minimum 2 characters',
                        },

                    },

                    latitude: {
                        type: "string",
                        pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
                        errorMessage: {
                            type: 'The latitude field must be a string',
                            pattern: 'Latitude not valid '

                        },

                    },

                    longitude: {
                        type: "string",
                        pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
                        errorMessage: {
                            type: 'The longitude field must be a string',
                            pattern: 'Longitude not valid '

                        },

                    },

                },
                required: ["location", "latitude", "longitude"],


                errorMessage: {
                    required: {
                        location: "Location field is required",
                        latitude: "Latitude field is required ",
                    }
                }
            },

            errorMessage: {
                type: "Add stop has invalid json format"
            }
        }
    },
    required: ["add_stop"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true, 
}

/** Create job validation  */
export const createJobValidator = async function (req, res, next) {

    /**Check if category json is a valid JSON */
    if (req.body.category_json && (await commonHelpers.isValidJson(req.body.category_json) != false)) {
        /** Parse the category json data */
        req.body.category_json = JSON.parse(req.body.category_json)
    }

    if (req.body.customer_id !== undefined && req.body.customer_id.trim() == '') {
        delete req.body.customer_id;
    }

    if (req.body.source_city !== undefined && req.body.source_city.trim() == '') {
        delete req.body.source_city;
    }

    if (req.body.source_postal_code !== undefined && req.body.source_postal_code.trim() == '') {
        delete req.body.source_postal_code;
    }

    if (req.body.destination_city !== undefined && req.body.destination_city.trim() == '') {
        delete req.body.destination_city;
    }

    if (req.body.destination_postal_code !== undefined && req.body.destination_postal_code.trim() == '') {
        delete req.body.destination_postal_code;
    }

    const isValid = validateSchema(req, schema);
    /** Check if isvalid status false return validation response */

    if (!isValid.status) {
        /** Return response */
        return res.status(isValid.status_code).json(isValid.error);
    }

    // if(req.body.add_stop != undefined){

    //     const isValidAddStop = validateSchema(req, addStopSchema);
    //     if (!isValidAddStop.status) {
    //         /** Return response */
    //         return res.status(isValidAddStop.status_code).json(isValidAddStop.error);
    //     }

    // }

    /** Stringify the price setting json data */
    req.body.category_json = JSON.stringify(req.body.category_json)

    next();
}