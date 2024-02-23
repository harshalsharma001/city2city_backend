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

      // Check user type
      if (userData.user_role !== commonConstants.USER_TYPE.DRIVER) {
        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
      }
      // Check if availability_json is a valid JSON
      let isJson = await this.commonHelpers.isValidJson(
        requestData.availability_json
      );

      // Return response if schedule_items is not in a valid JSON format
      if (!isJson) {
        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "SCHEDULE_DATA_NOT_JSON_FORMAT")
      }

      //parse the availability json data
      const jsonData = JSON.parse(requestData.availability_json);

      //Get slot count according to per days 
      const daysCount = jsonData.reduce((ind, row) => {
        const day = row.days.toLowerCase();
        ind[day] = (ind[day] || 0) + 1;
        return ind;
      }, {});


      // // Check according to day how much slot exits in db
      if (daysCount) {
        const exceededDay = Object.keys(daysCount).find(day => daysCount[day] > commonConstants.DRIVER_AVAILABILITY.ALLOW_ENTRIES);
        if (exceededDay) {
          return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "SAME_DAY_TWO_ENTRY_AVAILABLE");
        }
      }

      // Prepare query
      const where = { driver_id: userId };

      // Get exitsting data of driver schedule 
      const checkExistingSchedule = await this.scheduleModel.fetchObjWithSelectedFields(where, ['id', 'days', 'start_time', 'end_time'], tableConstants.C2C_DRIVER_AVAILABILITY);

      //Update schedule data
      if (checkExistingSchedule.length > 0) {
        const seenTimeSlots = new Map();

        for (const data of jsonData) {

          const day = data.days.toLowerCase();
          const startTime = data.start_time;
          const endTime = data.end_time;

          const key = `${day}-${startTime}-${endTime}`;

          // Check if duplicate slot exists for the same day
          if (seenTimeSlots.has(key) && seenTimeSlots.get(key).days === day) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USE_ANOTHER_START_TIME_FOR_SAME_DAYE");
          }

          seenTimeSlots.set(key, data);

          // Check if next slot's start time is greater than current slot's end time (for same day)
          const nextObjIndex = jsonData.findIndex(nextObj => nextObj.days.toLowerCase() === day && nextObj !== data);

          if (nextObjIndex !== -1) {
            const nextStartTime = jsonData[nextObjIndex].start_time;

            if (nextStartTime < endTime && startTime < jsonData[nextObjIndex].end_time) {
              return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USE_ANOTHER_START_TIME_FOR_SAME_DAYE");
            }
          }

        }

        //Deleted existing record 
        await this.scheduleModel.deleteObj(where, tableConstants.C2C_DRIVER_AVAILABILITY);
      }

      const scheduleData = jsonData.map((item) => ({
        ...item,
        //add driver_id, created_at keys in driver availability object
        driver_id: userId,
        created_at: currentTime
      }));

      //Save driver availability data into db
      const saveScheduleData = await this.scheduleModel.batchinsertObjWithIds(scheduleData, tableConstants.C2C_DRIVER_AVAILABILITY);

      if (saveScheduleData) {
        // return success response
        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
      } else {
        // error response
        return await this.commonHelpers.prepareResponse()
      }

    } catch (error) {
      // Log any errors that occur
      this.logger.error(error);
      // Return the error object
      return error;
    }
  }

  /*
    Function to fetch order
    @requestData request company id
    @reqQuery request page_no
  */
  async getScheduleList(userData) {
    try {
      const driverId = userData.user_id;

      // Check user type
      if (userData.user_role !== commonConstants.USER_TYPE.DRIVER) {
        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
      }

      // Define conditions for fetching schedule data
      const where = { driver_id: driverId },
        selectColumn = [
          "days",
          "start_time",
          "end_time",
          "is_available"
        ];

      // Fetch schedule details from the database
      const scheduleList = await this.scheduleModel.fetchObjWithSelectedFields(where, selectColumn, tableConstants.C2C_DRIVER_AVAILABILITY);

      const scheduleDataList = {};
      for (const entry of scheduleList) {

        // Destructure the data
        const { ...restList } = entry;
        const day = restList.days.toLowerCase();

        // Create or update day array in scheduleDataList
        if (!scheduleDataList[day]) {
          scheduleDataList[day] = [];
        }
        scheduleDataList[day].push(restList);
      }

      // return success response
      return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', scheduleDataList)

    } catch (error) {
      // Log any errors that occur
      this.logger.error(error);
      // Return the error object
      return error;
    }
  }
}

module.exports = scheduleService; // export module 

