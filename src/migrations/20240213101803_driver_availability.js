/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('c2c_driver_availability', function(table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('driver_id', 11).comment("FK->c2c_users.id");
        table.foreign('driver_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.enum('days', ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']).notNullable().comment('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
        table.time('start_time').nullable();
        table.time('end_time').nullable();
        table.boolean('is_available').defaultTo('1').comment("0:no, 1:yes");
        table.dateTime("created_at").notNullable();
        table.dateTime("updated_at").nullable();
    })
  
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('c2c_driver_availability');
};
