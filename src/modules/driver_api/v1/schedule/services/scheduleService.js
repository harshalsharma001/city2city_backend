import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import tableConstants from '~/constants/tableConstants';

class scheduleService {
  constructor({
    scheduleModel,
    DateTimeUtil,
    logger,
    commonHelpers
  }) {
    this.scheduleModel = scheduleModel;
    this.DateTimeUtil = DateTimeUtil;
    this.logger = logger;
    this.commonHelpers = commonHelpers;
  }

  /*
    Function to save driver schedule data
    @requestData userData data
  */
  async saveSchedule(requestData, userData) {
    try {
      const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
        userId = userData.user_id;

      // Check if availability_json is a valid JSON
      let isJson = await this.commonHelpers.isValidJson(
        requestData.availability_json
      );

      // Return response if container_items is not in a valid JSON format
      if (!isJson) {
        return {
          status_code: StatusCodes.BAD_REQUEST,
          code: this.commonHelpers.getResponseCode(
            "SCHEDULE_DATA_NOT_JSON_FORMAT"
          ),
        };
      }

      //parse the availability json data
      const jsonData = JSON.parse(requestData.availability_json);

      // Prepare query
      const where = { driver_id: userId };

      // Get exitsting data of driver schedule 
      const checkExistingSchedule = await this.scheduleModel.fetchObjWithSelectedFields(where, ['id', 'days', 'start_time', 'end_time'], tableConstants.C2C_DRIVER_AVAILABILITY);

      if (checkExistingSchedule) {

        for (const data of jsonData) {

          //Check slot time is same or not
          const checkTime = checkExistingSchedule.filter(existingEntry => {
            return data.days.toLowerCase() === existingEntry.days.toLowerCase() && (existingEntry.start_time < data.end_time && data.start_time < existingEntry.end_time);
          });

          // If already slot time available in db then not create same time solt
          if (checkTime.length > 0) {
            return {
              status_code: StatusCodes.BAD_REQUEST,
              code: await this.commonHelpers.getResponseCode("USE_ANOTHER_START_TIME_FOR_SAME_DAYE"),
            };
          }

          //Check same day data available for update
          const CheckData = checkExistingSchedule.filter(existingData => {
            return data.days.toLowerCase() === existingData.days.toLowerCase();
          });

          const [scheduleIds] = [[]];

          for (const row of CheckData) {
            // Push other properties unconditionally
            scheduleIds.push(row.id);
          }

          //Deleted existing record 
          await this.scheduleModel.deleteData(tableConstants.C2C_DRIVER_AVAILABILITY, scheduleIds, "id");
        }
      }

      const scheduleData = jsonData.map((item) => ({
        ...item,
        //add driver_id, created_at keys in driver availability object
        driver_id: userId,
        created_at: currentTime
      }));

      //Save driver availability data into db
      const saveScheduleDataData = await this.scheduleModel.batchinsertObjWithIds(scheduleData, tableConstants.C2C_DRIVER_AVAILABILITY);

      if (saveScheduleDataData) {
        // return success response
        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
      }

    } catch (error) {
      // Log any errors that occur
      this.logger.error(error);
      // Return the error object
      return error;
    }
  }
}

module.exports = scheduleService; // export module 

