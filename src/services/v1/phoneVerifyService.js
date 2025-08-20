import { StatusCodes } from "http-status-codes";

//Delete user service
class phoneVerifyService {

    constructor({ BaseModel, DateTimeUtil, logger, commonHelpers, commonConstants, tableConstants, Twilio }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.Twilio = Twilio;

    }

    /*
       Function to  phone Verify
       @userData data
     */
    async phoneVerify(requestData) {
        try {
            const dialCode = requestData.dial_code,
                phoneNumber = requestData.phone_number;

            // Call Twilio service
            const result = await this.Twilio.verifyPhoneNumber({
                dial_code: dialCode,
                phone_number: phoneNumber
            });

            if (!result.response.valid) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'NOT_VERIFY');
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

export default phoneVerifyService;

