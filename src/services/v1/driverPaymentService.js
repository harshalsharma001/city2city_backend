import { StatusCodes } from "http-status-codes";

//Delete user service
class driverPaymentService {

    constructor({ BaseModel, DateTimeUtil, logger, commonHelpers, commonConstants, tableConstants, commonJobModel, StripeLib }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
        this.commonJobModel = commonJobModel;
        this.StripeLib = StripeLib;


    }

  /**
 * Function to process pending payments for given job IDs.
 * @param {Object} req - Request containing job_ids in body
 */
  async getDriverPendingPayments(job_ids) {
    
    try {
        

        if (typeof job_ids === 'string') {
            job_ids = job_ids.split(',').map(id => id.trim());
        }

        const success = [];
        const failed = [];

        for (const encryptedJobId of job_ids) {
            const result = { job_id: encryptedJobId };

            try {
                const jobId = this.commonHelpers.decrypt(encryptedJobId);
                const jobData = await this.commonJobModel.fetchPendingJobsByDriver(jobId);

                if (!jobData) {
                    result.code = this.commonHelpers.getResponseCode('NO_PENDING_PAYMENT');
                    result.message = 'NO_PENDING_PAYMENT';
                    failed.push(result);
                    continue;
                }
                // Attach location and timestamp to result (for failure)
                result.driver_name = jobData.driver_name;
                result.source_location = jobData.source_location;
                result.destination_location = jobData.destination_location;
                result.created_at = jobData.created_at;

                if (!jobData.is_payout_enable) {
                    result.code = this.commonHelpers.getResponseCode('PAYOUT_NOT_ENABLED');
                    result.message = 'PAYOUT_NOT_ENABLED';
                    failed.push(result);
                    continue;
                }

                const transfer = await this.StripeLib.transferMoneyToConnectedAccount(
                    jobData.stripe_connected_id,
                    jobData.amount
                );

                if (!transfer.status) {
                    result.code = transfer.data?.code === 'balance_insufficient'
                        ? this.commonHelpers.getResponseCode('INSUFFICIENT_BALANCE_IN_STRIPE_DASHBOARD')
                        : this.commonHelpers.getResponseCode('FAILED_TO_TRANSFER_AMOUNT'); 

                        result.message = transfer.data?.code === 'balance_insufficient'
                            ? 'INSUFFICIENT_BALANCE_IN_STRIPE_DASHBOARD'
                            : 'FAILED_TO_TRANSFER_AMOUNT';
                    failed.push(result);
                    continue;
                }

                const payout = await this.StripeLib.payoutMoneyToExternalAccount(
                    jobData.stripe_connected_id,
                    jobData.amount
                );
               

                if (!payout.status) {
                    result.code = this.commonHelpers.getResponseCode('FAILED_TO_PAYOUT_AMOUNT');
                    result.message = 'FAILED_TO_PAYOUT_AMOUNT';
                    failed.push(result);
                    continue;
                }

                const payout_id = payout.data.id;
                const payout_status = payout.data.status;

               

                await this.baseModel.updateObj(
                    {payment_release: this.commonConstants.JOB.PAYMENT_STATUS.RELEASE_PAYMENT,payout_id: payout_id,payout_status: payout_status,paid_date : this.DateTimeUtil.getCurrentTimeObjForDB()},{ id: jobId },
                    this.tableConstants.C2C_JOBS
                );


                // For success, you may want to include details too
                  // Add only essential info in success
                success.push({
                    job_id: encryptedJobId,
                });

            } catch (err) {
                result.message = 'UNEXPECTED_ERROR';
                result.error = err?.message || 'Unknown error';
                failed.push(result);
            }
        }

        const responseMessage = failed.length > 0
            ? 'Payment for a few jobs was not successful. Please try again..'
            : 'All job payments were completed successfully';

        if (failed.length === 0) {
            // All jobs succeeded
            return this.commonHelpers.prepareResponse(StatusCodes.OK,'SUCCESS',{ success, failed, message: responseMessage });
        } else if (success.length !== 0) {
            // Some jobs succeeded, some failed
            return this.commonHelpers.prepareResponse(StatusCodes.OK,'PARTIAL_SUCCESS',{ success, failed, message: responseMessage });
        } else {
            // All jobs failed
            return this.commonHelpers.prepareResponse(StatusCodes.OK,'FAILED_TO_PAYOUT_AMOUNT',{ success, failed, message: responseMessage });
        }


    } catch (error) {
        this.logger.error(error);
        return this.commonHelpers.prepareResponse(
            StatusCodes.INTERNAL_SERVER_ERROR,
            'INTERNAL_SERVER_ERROR',
            { error: error?.message || 'Unknown server error' }
        );
    }
}



}

export default driverPaymentService;

