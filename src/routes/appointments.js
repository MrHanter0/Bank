const express = require('express');
const { Appointment } = require('../database/models/Appointment');
const { Employee } = require('../database/models/Employee');
const { User } = require('../database/models/User');
const { Op } = require('sequelize');

const router = express.Router();

// Получение всех записей
router.get('/', async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      include: [
        { model: User, as: "User", attributes: ['firstName', 'lastName', 'email'] },
        { model: Employee, as: "Employee", attributes: ['firstName', 'lastName', 'position'] }
      ]
    });
    res.json(appointments);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получение записей текущего клиента
router.get('/client', async (req, res) => {
  try {

    const appointments = await Appointment.findAll({
      where: { userId: req.user.id },
      include: [{ model: Employee, attributes: ['firstName', 'lastName', 'position'] }]
    });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получение записей сотрудника
router.get('/employee/:employeeId', async (req, res) => {
  try {
    const { employeeId } = req.params;

    const appointments = await Appointment.findAll({
      where: { employeeId },
      include: [{ model: User, as: "User", attributes: ['firstName', 'lastName', 'email'] }]
    });

    res.json(appointments);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Создание записи
router.post('/', async (req, res) => {
  try {
    const { userId, employeeId, date, startTime, endTime, serviceType } = req.body;

    const employee = await Employee.findByPk(employeeId);
    if (!employee) {
      return res.status(404).json({ error: 'Сотрудник не найден' });
    }

    const conflictingAppointment = await Appointment.findOne({
      where: {
        employeeId,
        date,
        [Op.or]: [
          {
            startTime: { [Op.lt]: endTime },
            endTime: { [Op.gt]: startTime }
          }
        ]
      }
    });

    if (conflictingAppointment) {
      return res.status(400).json({ error: 'Это время уже занято' });
    }

    const appointment = await Appointment.create({
      userId,
      employeeId,
      date,
      startTime,
      endTime,
      serviceType
    });

    const createdAppointment = await Appointment.findByPk(appointment.id, {
      include: [
        { model: User, as: "User", attributes: ['firstName', 'lastName'] },
        { model: Employee, as: "Employee", attributes: ['firstName', 'lastName', 'position'] }
      ]
    });

    res.status(201).json(createdAppointment);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Отмена записи
router.put('/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findByPk(id);
    if (!appointment) {
      return res.status(404).json({ error: 'Запись не найдена' });
    }

    if (req.user && appointment.userId !== req.user.id && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Доступ запрещен' });
    }

    await appointment.update({ status: 'cancelled' });
    res.json({ message: 'Запись отменена' });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получение свободного времени сотрудника
router.get('/available/:employeeId/:date', async (req, res) => {
  try {
    const { employeeId, date } = req.params;

    const employee = await Employee.findByPk(employeeId);
    if (!employee) {
      return res.status(404).json({ error: 'Сотрудник не найден' });
    }

    const appointments = await Appointment.findAll({
      where: {
        employeeId,
        date,
        status: 'scheduled'
      }
    });

    // Рабочие часы: 9:00 - 18:00
    const workingHours = [];
    for (let hour = 9; hour < 18; hour++) {
      const timeSlot = `${hour.toString().padStart(2, '0')}:00`;

      const isBooked = appointments.some(apt =>
        apt.startTime === timeSlot ||
        (apt.startTime < timeSlot && apt.endTime > timeSlot)
      );

      if (!isBooked) {
        workingHours.push(timeSlot);
      }
    }

    res.json(workingHours);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;