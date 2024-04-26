import fs from "fs";
import uniqid from "uniqid";
import commonConstants from "~/constants/commonConstants";
import commonHelpers from '~/helpers/commonHelpers';
const sharp = require("sharp");
import AWS from "aws-sdk";
import Path from "path";

/**
 * File Upload Library
 */


const s3Obj = new AWS.S3({
	"accessKeyId": process.env.AWS_S3_ACCESS_KEY_ID,
	"secretAccessKey": process.env.AWS_S3_SECRET_ACCESS_KEY,
	"region": process.env.AWS_S3_REGION
});

const storageDirectory = process.env.STORAGE_DIRECTORY;


class FileUpload {
	/**
	 * Upload File.
	 *
	 * @param  {Object} fileObject
	 * @param  {String} folder
	 * @param  {String} forBlog
	 * @returns {Boolean}
	 */
	async uploadFile(file, directory = "testing", name = "") {
		return new Promise((resolve, reject) => {
			if (file !== "" && file !== null && file !== undefined) {
				const ext = file.name.split(".").pop(),
					absolutePath = commonConstants.STORAGE_PATH + directory,
					fileName = `${uniqid()}.${ext}`;

				// Check Directory
				if (!fs.existsSync(absolutePath)) {
					fs.mkdirSync(absolutePath, { recursive: true });
				}

				const fileNameWithPath = `${absolutePath}/${fileName}`;

				file.mv(fileNameWithPath, (err) => {
					if (err) {
						reject(err);
					} else {
						const output = { name: fileName };
						resolve(output);
					}
				});
			} else {
				const output = { name: "" };
				resolve(output);
			}
		});
	}

	/**
	 * Upload File webp.
	 *
	 * @param  {Object} fileObject
	 * @param  {String} folder
	 * @returns {Boolean}
	 */
	uploadFileWebp(fileObject, folder) {
		return new Promise((resolve, reject) => {
			if (
				fileObject !== "" &&
				fileObject !== null &&
				fileObject !== undefined
			) {
				const ext = fileObject.name.split(".").pop(),
					directory = commonConstants.STORAGE_PATH + folder,
					fileName = `${uniqid()}.webp`;

				// Check Directory
				if (!fs.existsSync(directory)) {
					fs.mkdirSync(directory, { recursive: true });
				}

				const fileNameWithPath = `${directory}/${fileName}`;

				fileObject.mv(fileNameWithPath, (err) => {
					if (err) {
						reject(err);
					} else {
						const originalImagePath = fileNameWithPath,
							thumbDirectory = directory;
						const thumbImagePath = `${thumbDirectory}/${fileName}`;

						/**
						 * Crop image in thumb size(300 X 300)
						 */
						sharp(originalImagePath)
							.webp({ quality: 25 })
							.toBuffer()
							.then((thumbData) => {
								// Check Directory
								if (!fs.existsSync(thumbDirectory)) {
									fs.mkdirSync(thumbDirectory, { recursive: true });
								}
								const writeStream = fs.createWriteStream(thumbImagePath);

								// write some data with a base64 encoding
								writeStream.write(thumbData, "base64");

								// the finish event is emitted when all data has been flushed from the stream
								writeStream.on("finish", () => { });
							})
							.catch((error) => {
								reject(error);
							});

						const output = {
							name: fileName,
							path: fileNameWithPath,
							thumbImagePath: thumbImagePath,
						};
						resolve(output);
					}
				});
			} else {
				const output = { name: "" };

				resolve(output);
			}
		});
	}

	/**
	 * Upload Multiple Files.
	 *
	 * @param  {Object} fileObject
	 * @param  {String} folder
	 * @returns {Boolean}
	 */
	uploadMultipleFile(fileObject, folder) {
		const fileArray = [],
			fileObjectLength = fileObject.length;
		let count = 0;
		return new Promise((resolve, reject) => {
			fileObject.map(async (file) => {
				count++;
				const ext = file.name.split(".").pop(),
					directory = commonConstants.STORAGE_PATH + folder,
					fileName = `${uniqid()}.${ext}`;

				// Check Directory
				if (!fs.existsSync(directory)) {
					fs.mkdirSync(directory);
				}

				const fileNameWithPath = `${directory}/${fileName}`;

				fileArray.push(fileName);
				await file.mv(fileNameWithPath, (err) => {
					if (err) {
						return reject(false);
					} else {
						const originalImagePath = fileNameWithPath,
							thumbDirectory = directory + folderConstants.UPLOAD_THUMB_FOLDER;
						const thumbImagePath = `${thumbDirectory}/${fileName}`;

						/**
						 * Crop image in thumb size(300 X 300)
						 */
						sharp(originalImagePath)
							.rotate()
							.resize(300, 300)
							.toBuffer()
							.then((thumbData) => {
								// Check Directory
								if (!fs.existsSync(thumbDirectory)) {
									fs.mkdirSync(thumbDirectory, { recursive: true });
								}
								const writeStream = fs.createWriteStream(thumbImagePath);

								// write some data with a base64 encoding
								writeStream.write(thumbData, "base64");

								// the finish event is emitted when all data has been flushed from the stream
								writeStream.on("finish", () => { });
							})
							.catch((error) => {
								reject(error);
							});

						const output = {
							name: fileName,
							path: fileNameWithPath,
							thumbImagePath: thumbImagePath,
						};

						resolve(output);
					}
				});
				if (count === fileObjectLength) {
					return resolve(fileArray);
				}
			});
		});
	}

	/**
	 * File unlink.
	 *
	 * @param  {Object} fileName
	 * @param  {String} folder
	 * @returns {Boolean}
	 */
	unlinkFile(fileName, folder) {
		const directory = commonConstants.STORAGE_PATH + folder,
			path = `${directory}/${fileName}`;

		fs.unlink(path, (err) => {
			if (err) {
				console.error(err);
				return;
			}
			return;
			// file removed
		});
	}

	/**
	 * File unlink using file path with name.
	 *
	 * @param  {String} filePath
	 * @returns {Boolean}
	 */
	unlinkFileUsingPath(filePath) {
		fs.unlink(filePath, (err) => {
			if (err) {
				console.error(err);

				return;
			}

			return;
			// file removed
		});
	}


	/**
	* Upload Image to s3 bucket with webp.
	*
	* @param  {Object} file
	* @param  {Object} directory
	* @param  {Object} name
	* @returns {Object}
	*/

	// upload image to s3 bucket
	uploadToS3(file, directory) {
		const extension = Path.extname(file.name).toLowerCase(),
			fileType = file.mimetype.split("/")[0];
		if (extension == '.pdf') {

			const fileName = `${commonHelpers.getRandomString(10)}.pdf`,
				fileNameWithPath = `${storageDirectory}/${directory}/${fileName}`;

			console.log('fileNameWithPath', fileNameWithPath);
			return new Promise((resolve, reject) => {

				const params = {
					"Bucket": process.env.AWS_S3_BUCKET_NAME, //BUCKET_NAME,
					"Key": fileNameWithPath,
					"Body": file.data,
					"ACL": 'public-read',
					'ContentDisposition': "inline",
					'ContentType': "application/pdf"
				};

				s3Obj.putObject(params, (err, data) => {
					if (err) {
						console.log("err to upload in s3--", err);
						reject(err);
					} else {
						resolve(fileName);
					}
				});
			});

		} else if (fileType == "video") {
			const fileName = `${commonHelpers.getRandomString(10)}.mp4`,
				fileNameWithPath = `${storageDirectory}/${directory}/${fileName}`;
			return new Promise((resolve, reject) => {

				const params = {
					"Bucket": process.env.AWS_S3_BUCKET_NAME, //BUCKET_NAME,
					"Key": fileNameWithPath,
					"Body": file.data,
					"ACL": 'public-read',
					'ContentDisposition': "inline",
					// 'ContentType': "video/mp4"
				};

				s3Obj.putObject(params, (err, data) => {
					if (err) {
						console.log("err to upload in s3--", err);
						reject(err);
					} else {
						resolve(fileName);
						console.log("fileName uploded>>", fileName);
					}
				});
			});
		} else {
			const fileName = `${commonHelpers.getRandomString(10)}.webp`,
				fileNameWithPath = `${storageDirectory}/${directory}/${fileName}`;
			console.log('storageDirectory', storageDirectory);
			console.log('fileNameWithPath', fileNameWithPath);
			return new Promise((resolve, reject) => {
				//Convert img to webp 
				sharp(file.data)
					//.webp({ quality: 50 })
					// .resize({ height: 500, width: 500 })
					.toBuffer()
					.then((imgData) => {
						const params = {
							"Bucket": process.env.AWS_S3_BUCKET_NAME, //BUCKET_NAME,
							"Key": fileNameWithPath,
							"Body": imgData,
							"ACL": 'public-read',
							"ContentDisposition": 'inline',
						};

						s3Obj.putObject(params, (err, data) => {
							if (err) {
								console.log("err to upload in s3--", err);
								reject(err);
							} else {
								resolve(fileName);
							}
						});
					}).catch((error) => {
						reject(error);
						console.log("error in sharp", error);
						logger.error(error);
					});

			});
		}
	}

	/**
	 * Delete Object from  s3 .
	 *
	 * @param  {Object} file
						* @returns {Object}
						*/
	deleteFile(file) {
		console.log("file library", file);
		return new Promise((resolve, reject) => {
			const params = {
				"Bucket": process.env.AWS_S3_BUCKET_NAME,//process.env.BUCKET_NAME,
				"Key": file
			};
			console.log("params", params);
			s3Obj.deleteObject(params, (err, data) => {

				if (err) {
					reject(err);
					console.log("err", err);
				}
				resolve(data);
				console.log("data", data);
			});
		});
	}
	// async assumeRoleAndAccessS3() {

	//   const sts = new AWS.STS();
	//   AWS.config.update({region: 'us-eest-2'});
	//   // AWS.config.update({AWS_SDK_LOAD_CONFIG
	//   //   : 1});

	//     // console.log('q',a);
	//   // AWS.config.credentials = new AWS.SharedIniFileCredentials({ profile: 'default' });

	//   // console.log('AWS.config.credentials', AWS.config.credentials);

	//   console.log('sts.assumeRole',sts)

	//   // Replace 'your-role-arn' with the ARN of your IAM role

	//   const assumeRoleParams = {
	//     RoleArn: 'arn:aws:iam::533267437556:role/Swiftvan_Role_s3',
	//     RoleSessionName: 'swiftvan-access-s3',
	//   };



	//   console.log('assumeRoleParams', assumeRoleParams);

	//   try {
	//     const assumedRole = await sts.assumeRole(assumeRoleParams).promise();

	//     console.log('assumedRole', assumedRole);
	//     // return false;


	//     // Create an S3 client using the temporary credentials
	//     const s3 = new AWS.S3({
	//       accessKeyId: assumedRole.Credentials.AccessKeyId,
	//       secretAccessKey: assumedRole.Credentials.SecretAccessKey,
	//       sessionToken: assumedRole.Credentials.SessionToken
	//     });
	//     // Example: List objects in an S3 bucket
	//     const listObjectsParams = { Bucket: 'swiftvan' };
	//     const objects = await s3.listObjectsV2(listObjectsParams).promise();
	//     console.log("Objects in bucket:", objects.Contents);

	//   } catch (error) {
	//     console.error("Error:", error.message);
	//   }
	// }


	// Import AWS SDK

	// Configure AWS SDK with your preferred region



	// Call the function to access S3 with the assumed role
	// accessS3WithAssumedRole();


}

module.exports = FileUpload;