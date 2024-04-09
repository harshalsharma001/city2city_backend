/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('c2c_options').del()
  await knex('c2c_options').insert([
    {option_name: 'rowValue1', option_value: "dummy 1", option_type:"commission"}
  ]);
};
