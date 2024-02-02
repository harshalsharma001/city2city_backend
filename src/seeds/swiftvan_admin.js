/**
 * @param { import("knex").Knex } knex
 * 
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Delete all existing entries
  await knex('swiftvan_admin').del()
  await knex('swiftvan_admin').insert([
    { fullname: 'Admin', email: 'admin@swiftvan.com', password: '$2a$10$tdqfivMgN4IHEp966FEor.uuJnNAqZgU2FUPesGoDbY2ZMqpM4gDW' }
  ]);
};