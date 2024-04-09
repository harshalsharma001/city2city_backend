import { StatusCodes } from "http-status-codes";
import tableConstants from '~/constants/tableConstants';
import DateTimeUtil from '~/utils/DateTimeUtil';
import logger from '~/utils/logger';
import commonConstants from '~/constants/commonConstants';
import commonHelpers from '~/helpers/commonHelpers';
import BaseModel from '~/models/BaseModel'

const baseModelObj = new BaseModel();
const dateTimeUtilObj = new DateTimeUtil();
class cronService {

    /*
     * cancel automatic job request status
    */
    async automaticCancelJobRequest() {
        try {

            const where = {
                job_status: commonConstants.JOB.JOB_STATUS.PENDING,
                request_status: commonConstants.JOB.REQUEST_STATUS.PENDING
            }

            // Fetch job list
            const jobList = await baseModelObj.fetchObjWithSelectedFields(where, ['id', 'availability_date', 'availability_time', 'request_status'], tableConstants.C2C_JOBS);

            if (jobList.length > 0) {
                //Get diffrence b/w current time and job time
                jobList.forEach(async job => {
                    const timeDifference = dateTimeUtilObj.getTimeDiffernce(job.availability_time, job.availability_date);
                    console.log("timeDifference", timeDifference)
                    const where = { id: job.id },
                        updateData = { request_status: commonConstants.JOB.REQUEST_STATUS.REJECT_DRIVER }
                    //When diffrence is less than equal to 60 minutes 
                    if (timeDifference <= commonConstants.MINUTES) {
                        const result = await baseModelObj.updateObj(updateData, where, tableConstants.C2C_JOBS);
                        await baseModelObj.deleteObj({ 'job_id': job.id }, tableConstants.C2C_JOB_ASSIGNMENTS);
                    }

                });
            }
            // return success response
            return await commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            logger.error(error);
            // Return the error object
            return error;
        }
    }

}

module.exports = cronService; // export module 