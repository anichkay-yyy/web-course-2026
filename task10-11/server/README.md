# Сервер
Установка — `npm install`. Запуск — `npm start`. База database.sqlite создаётся при запуске. Ниже лог curl с отдельной базой в памяти.

```
GET categories
[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Зарплата","type":"income"}] HTTP 200
POST categories
{"id":4,"name":"Книги","type":"expense"} HTTP 201
POST transactions
{"id":1,"amount":25,"category_id":4,"date":"2026-12-01","comment":"","name":"Книги","type":"expense"} HTTP 201
GET transactions?type=expense&from=2026-12-01
[{"id":1,"amount":25,"category_id":4,"date":"2026-12-01","comment":"","name":"Книги","type":"expense"}] HTTP 200
PUT transactions/1
{"id":1,"amount":12,"category_id":4,"date":"2026-12-02","comment":"","name":"Книги","type":"expense"} HTTP 200
DELETE transactions/1
{"id":1,"amount":12,"category_id":4,"date":"2026-12-02","comment":"","name":"Книги","type":"expense"} HTTP 200
```
