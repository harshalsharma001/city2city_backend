import { StatusCodes } from "http-status-codes";

//Job service
class jobService {

    constructor({ jobAdminModel, DateTimeUtil, logger, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.jobAdminModel = jobAdminModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.folderConstants = folderConstants;
        this.tableConstants = tableConstants;

    }

    async jobList(req) {
        try {

            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = 10,
                offset = (page_no - 1) * limit,
                search = req.query.search,
                list_for = req.query.list_for,
                driver_id = req.query.driver_id != undefined ? this.commonHelpers.decrypt(req.query.driver_id) : '0',
                customer_id = req.query.customer_id != undefined ? this.commonHelpers.decrypt(req.query.customer_id) : '0',
                filter_by_date = req.query.filter_by_date,
                filter_by_job_status = req.query.filter_by_job_status,
                filter_by_track_job = req.query.filter_by_track_job,
                filter_by_category = req.query.filter_by_category != undefined ? this.commonHelpers.decrypt(req.query.filter_by_category) : null

            let totalData = offset + limit,
                loadMore = false;

            let [jobList, jobListCount] = await Promise.all([
                this.jobAdminModel.fetchJobList(driver_id, customer_id, list_for, filter_by_date, filter_by_job_status, filter_by_category, filter_by_track_job, search, limit, offset, this.tableConstants.C2C_JOBS),
                this.jobAdminModel.fetchJobList(driver_id, customer_id, list_for, filter_by_date, filter_by_job_status, filter_by_category, filter_by_track_job, search, limit, offset, this.tableConstants.C2C_JOBS, 1)
            ]);

            jobList.forEach(async element => {
                element.id = this.commonHelpers.encrypt(element.id)
                element.stops = (JSON.parse(element.stops)).length
                element.date = await this.DateTimeUtil.changeFormat(element.date, "YYYY-MM-DD")
                //For driver job list
                if (list_for == 1) {
                    delete element.driver_first_name;
                    delete element.driver_last_name;
                } //For customer job list
                else if (list_for == 2) {
                    delete element.customer_first_name;
                    delete element.customer_last_name;
                }
            });

            if (totalData <= jobListCount) {
                loadMore = true;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { jobList, loadMore, jobListCount })

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async jobDetail(req) {
        try {
            let job_id = this.commonHelpers.decrypt(req.body.job_id),
                jobDetail = await this.jobAdminModel.fetchJobDetail(job_id, this.tableConstants.C2C_JOBS);
            const folderPath = this.commonConstants.JOB_TRACK.FILE_UPLOAD_PATH;

            if (!jobDetail) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            jobDetail.items = await this.jobAdminModel.fetchJobItems(job_id, this.tableConstants.C2C_JOB_ITEMS);

            jobDetail.jobTrackList = await this.jobAdminModel.fetchObjWithSelectedFields({ 'job_id': job_id }, ["id", "action", "image", "created_at"], this.tableConstants.C2C_JOB_TRACKS);

            jobDetail.jobTrackList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
                element.image = element.image ? `${process.env.S3_BASE_PATH}${folderPath}/${element.image}` : null;
                jobDetail.track_job = element.action;
            });

            jobDetail.stops = JSON.parse(jobDetail.stops)
            jobDetail.id = this.commonHelpers.encrypt(jobDetail.id)

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', jobDetail)

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

module.exports = jobService;