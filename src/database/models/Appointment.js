const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config');

class Appointment extends Model {

    isActive() {
        return this.status === 'scheduled';
    }

    canBeCancelled() {
        if (!this.isActive()) return false;

        const appointmentDate = new Date(this.date);
        const today = new Date();
        const diffTime = appointmentDate - today;
        const diffHours = diffTime / (1000 * 60 * 60);

        return diffHours > 24;
    }
}

Appointment.init({
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            isDate: true,
            isAfter: {
                args: [new Date().toISOString().split('T')[0]],
                msg: 'Дата должна быть в будущем'
            }
        }
    },
    startTime: {
        type: DataTypes.TIME,
        allowNull: false,
        field: 'start_time',
        validate: {
            is: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
        }
    },
    endTime: {
        type: DataTypes.TIME,
        allowNull: false,
        field: 'end_time',
        validate: {
            is: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
        }
    },
    status: {
        type: DataTypes.ENUM('scheduled', 'completed', 'cancelled'),
        defaultValue: 'scheduled'
    },
    serviceType: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    employeeId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'employees',
            key: 'id'
        }
    }
}, {
    sequelize: sequelize,
    modelName: 'Appointment',
    tableName: 'appointments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',


    validate: {
        timeRangeValid() {
            if (this.startTime >= this.endTime) {
                throw new Error('Время начала должно быть раньше времени окончания');
            }
        },
        durationValid() {
            const start = new Date(`1970-01-01T${this.startTime}`);
            const end = new Date(`1970-01-01T${this.endTime}`);
            const diffHours = (end - start) / (1000 * 60 * 60);

            if (diffHours > 2) {
                throw new Error('Длительность встречи не может превышать 2 часа');
            }
        }
    }
});


module.exports = { Appointment };