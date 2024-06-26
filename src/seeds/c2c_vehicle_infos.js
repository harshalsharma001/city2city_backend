/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Deletes ALL existing entries
  await knex('c2c_vehicle_infos').del()
  await knex('c2c_vehicle_infos').insert([
    {
      id: 1, vehicle_image: "luton_van_img.png", vehicle_name: 'Luton Van', size: 5, vehicle_description: 'Length: 4.0 m \n Width: 2.0 m \n Height: 2.2 m \n Payload: 1200 - 1600 kg'
      , time: 90
    },
    { id: 2, vehicle_image: "extra_large_van_img.png", vehicle_name: 'Extra Large', size: 4, vehicle_description: 'Length: 4.5 m \n Width: 2.0 m \n Height: 2.0 m \n Payload: 1,300 kg', time: 90 },
    { id: 3, vehicle_image: "large_van_img.png", vehicle_name: 'Large Van', size: 3, vehicle_description: 'Length: 3.4 m \n Width: 1.7 m \n Height: 1.7 m \n Payload: 1,200 kg', time: 60 },
    { id: 4, vehicle_image: "medium_bus_img.png", vehicle_name: 'Medium Van', size: 2, vehicle_description: 'Length: 2.4 m \n Width: 1.7 m \n Height: 1.4 m \n Payload: 900 kg', time: 45 },
    { id: 5, vehicle_image: "small_van_img.png", vehicle_name: 'Small Van', size: 1, vehicle_description: 'Length: 1.7 m \n Width: 1.5 m \n Height: 1.2 m \n Payload: 500 kg', time: 30 }
  ]);
};