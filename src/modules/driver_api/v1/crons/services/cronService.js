import { StatusCodes } from "http-status-codes";
import Path from "path";

export class cronService {

    constructor({
        cronModel,
        DateTimeUtil,
        logger,
        commonHelpers,
        commonConstants,
        tableConstants
    }) {
        this.cronModel = cronModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants
    }

    /*
     * cancel automatic job request status
    */
    async automaticCancelJobRequest() {
        try {

            const where = {
                job_status: this.commonConstants.JOB.JOB_STATUS.PENDING,
                request_status: this.commonConstants.JOB.REQUEST_STATUS.PENDING
            }
          
            // Fetch job list
            const jobList = await this.cronModel.fetchObjWithSelectedFields(where, ['id', 'availability_date', 'availability_time', 'request_status'], this.tableConstants.C2C_JOBS);
        
            if ( jobList.length > 0 ) {
                //Get diffrence b/w current time and job time
                jobList.forEach(async job => {
                   const timeDifference = this.DateTimeUtil.getTimeDiffernce(job.availability_time, job.availability_date);
                   console.log("timeDifference", timeDifference)
                   const where = { id: job.id },
                   updateData = { request_status: this.commonConstants.JOB.REQUEST_STATUS.REJECT_DRIVER }
                    //When diffrence is less than equal to 60 minutes 
                    if( timeDifference <= this.commonConstants.MINUTES ) {
                        const result = await this.cronModel.updateObj(updateData, where, this.tableConstants.C2C_JOBS);
                    }

                }); 
            }
            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            return false;
        }
    }

}

module.exports = cronService; // export module 