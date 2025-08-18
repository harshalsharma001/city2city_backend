import axios from "axios";

/**
 *  GET vehicle info
 */
class VehicleInfoLib {
	constructor() {
	}
	// get vehicle details
	async getVehicleDetails(registrationNumber = 'EW19BCU') {
		return axios.post(
			"https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles",
			{ registrationNumber },
			{
				headers: {
					"x-api-key": process.env.VEHICLE_ENQUIRY_API_KEY,
					"Content-Type": "application/json",
				},
			}
		)
			.then((response) => {
				let res = {
					status: true,
					data: response.data,
				};
				return res;
			})
			.catch((error) => {
				let res = {
					status: false,
					data: error.response ? error.response.data : error.message,
				};
				return res;
			});
	}


}

module.exports = VehicleInfoLib;