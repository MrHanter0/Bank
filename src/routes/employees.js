const express = require('express');
const { Appointment } = require('../database/models/Appointment');
const { Employee } = require('../database/models/Employee');
const bcrypt = require('bcrypt');

const router = express.Router();

// Получение всех сотрудников
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.findAll({
      attributes: { exclude: ['password'] },
      include: [{ model: Appointment, as: 'Appointments' }]
    });
    res.json(employees);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получение сотрудника по ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await Employee.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Appointment, as: 'Appointments' }]
    });

    if (!employee) {
      return res.status(404).json({ error: 'Сотрудник не найден' });
    }

    res.json(employee);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Создание сотрудника
router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, email, password, position, specialization, experience, gender } = req.body;

    const existingEmployee = await Employee.findOne({ where: { email } });
    if (existingEmployee) {
      return res.status(400).json({ error: 'Email уже используется' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await Employee.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      position,
      specialization: specialization || [],
      experience,
      gender
    });
    console.log(employee)
    const employeeWithoutPassword = employee.toJSON();
    delete employeeWithoutPassword.password;

    res.status(201).json(employeeWithoutPassword);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Обновление сотрудника (админ)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await Employee.findByPk(id);
    if (!employee) {
      return res.status(404).json({ error: 'Сотрудник не найден' });
    }

    await employee.update(req.body);

    const updatedEmployee = await Employee.findByPk(id, { attributes: { exclude: ['password'] } });
    res.json(updatedEmployee);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Удаление сотрудника
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await Employee.findByPk(id);
    if (!employee) {
      return res.status(404).json({ error: 'Сотрудник не найден' });
    }

    await Appointment.destroy({ where: { employeeId: id } });
    await employee.destroy();

    res.json({ message: 'Сотрудник удален' });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;