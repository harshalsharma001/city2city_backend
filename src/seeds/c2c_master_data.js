/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Deletes ALL existing entries
  await knex('c2c_master_data').del()
  await knex('c2c_master_data').insert([
    { data_ref_key: 'colours', value_name: 'Red', value_code: '#ff0000', time: null },
    { data_ref_key: 'colours', value_name: 'Black', value_code: '#0000ff', time: null },
    { data_ref_key: 'colours', value_name: 'Gray', value_code: '#808080', time: null },
    { data_ref_key: 'colours', value_name: 'White', value_code: '#ffffff', time: null },
    { data_ref_key: 'colours', value_name: 'Dark Gray', value_code: '#A9A9A9', time: null },
    { data_ref_key: 'property_types', value_name: 'Room', value_code: null, time: null },
    { data_ref_key: 'property_types', value_name: 'Storage', value_code: null, time: null },
    { data_ref_key: 'property_types', value_name: 'House', value_code: null, time: null },
    { data_ref_key: 'property_types', value_name: 'Flat', value_code: null, time: null },
    { data_ref_key: 'property_types', value_name: '1 bed home', value_code: "static", time: null },
    { data_ref_key: 'property_types', value_name: '2 bed home', value_code: "static", time: null },
    { data_ref_key: 'property_types', value_name: '3 bed home', value_code: "static", time: null },
    { data_ref_key: 'property_types', value_name: '4+ bed home', value_code: "static", time: null },
    { data_ref_key: 'property_types', value_name: 'Storage unit', value_code: "static", time: null },
    { data_ref_key: 'helpers', value_name: 'No Help Required', value_code: 'no_help_required', time: null },
    { data_ref_key: 'helpers', value_name: 'With Driver Help', value_code: 'driver_assistance', time: null },
    { data_ref_key: 'helpers', value_name: 'Driver + 1 Porter', value_code: 'driver_helper', time: null },
    { data_ref_key: 'helpers', value_name: 'Driver + 2 Porters', value_code: 'driver_2_helper', time: null },
    { data_ref_key: 'floors', value_name: 'Basement', value_code: '1', time: 5 },
    { data_ref_key: 'floors', value_name: 'Ground floor', value_code: '0', time: 0 },
    { data_ref_key: 'floors', value_name: '1st floor', value_code: '1', time: 5 },
    { data_ref_key: 'floors', value_name: '2nd floor', value_code: '2', time: 10 },
    { data_ref_key: 'floors', value_name: '3rd floor', value_code: '3', time: 15 },
    { data_ref_key: 'floors', value_name: '4th floor', value_code: '4', time: 20 },
    { data_ref_key: 'floors', value_name: '5th floor', value_code: '5', time: 25 },
    { data_ref_key: 'floors', value_name: '6th floor', value_code: '6', time: 30 },
    { data_ref_key: 'floors', value_name: '7th floor', value_code: '7', time: 35 },
    { data_ref_key: 'floors', value_name: '8th floor', value_code: '8', time: 40 },
    { data_ref_key: 'floors', value_name: 'Above 8th floor', value_code: '9', time: 45 },
    { data_ref_key: 'B2B', value_name: 'Prescription & medicinal Delivery Service', value_code: null, time: null },
    { data_ref_key: 'B2B', value_name: 'White Glooves Service', value_code: null, time: null },
    { data_ref_key: 'B2B', value_name: 'Value-Added Services', value_code: null, time: null },
    { data_ref_key: 'B2B', value_name: 'Freight Forwarding', value_code: null, time: null },
    { data_ref_key: 'weight_units', value_name: 'KG', value_code: null, time: null },
    { data_ref_key: 'weight_units', value_name: 'Pound', value_code: null, time: null },
    { data_ref_key: 'dimension_units', value_name: 'CM', value_code: null, time: null },
    { data_ref_key: 'dimension_units', value_name: 'Inch', value_code: null, time: null },
  ]);
};
