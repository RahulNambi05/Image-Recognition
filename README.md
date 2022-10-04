# AI Prediction
Web AI prediction system using Django and Vue.js

# Requirements
This document was written on Ubuntu18.04

- Python >= 3.7
- npm >= 8.11.0
- nodejs >= 16.16.0

# Prepare develop environment

## Install MySQL
`sudo apt install mysql-server`

## Check mysql is running
`sudo systemctl status mysql`

## Setup mysql security settup
`sudo mysql_secure_installation`

```
ubuntu@ubuntu:~/ai_prediction/backend$ sudo mysql_secure_installation

Securing the MySQL server deployment.

Connecting to MySQL using a blank password.

VALIDATE PASSWORD PLUGIN can be used to test passwords
and improve security. It checks the strength of password
and allows the users to set only those passwords which are
secure enough. Would you like to setup VALIDATE PASSWORD plugin?

Press y|Y for Yes, any other key for No: y

There are three levels of password validation policy:

LOW    Length >= 8
MEDIUM Length >= 8, numeric, mixed case, and special characters
STRONG Length >= 8, numeric, mixed case, special characters and dictionary                  file

Please enter 0 = LOW, 1 = MEDIUM and 2 = STRONG: 0
Please set the password for root here.

New password:

Re-enter new password:

Estimated strength of the password: 50
Do you wish to continue with the password provided?(Press y|Y for Yes, any other key for No) : y
By default, a MySQL installation has an anonymous user,
allowing anyone to log into MySQL without having to have
a user account created for them. This is intended only for
testing, and to make the installation go a bit smoother.
You should remove them before moving into a production
environment.

Remove anonymous users? (Press y|Y for Yes, any other key for No) : y
Success.


Normally, root should only be allowed to connect from
'localhost'. This ensures that someone cannot guess at
the root password from the network.

Disallow root login remotely? (Press y|Y for Yes, any other key for No) : y
Success.

By default, MySQL comes with a database named 'test' that
anyone can access. This is also intended only for testing,
and should be removed before moving into a production
environment.


Remove test database and access to it? (Press y|Y for Yes, any other key for No) : y
 - Dropping test database...
Success.

 - Removing privileges on test database...
Success.

Reloading the privilege tables will ensure that all changes
made so far will take effect immediately.

Reload privilege tables now? (Press y|Y for Yes, any other key for No) : y
Success.

All done!
```

## Install mysqclient
`sudo apt-get install libmysqlclient-dev build-essential libssl-dev libffi-dev python3.7-dev`  
`pip3 install --upgrade pip setuptools`  
`pip3 install mysqlclient`  


## Create database
`sudo mysql`
```
mysql> ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '1qaz2wsx';
mysql>
mysql> CREATE DATABASE ai_prediction DEFAULT CHARACTER SET utf8 COLLATE utf8_general_ci;
```

## Clone repository
`git clone https://github.com/systemsnakashima/ai_prediction.git`
`cd ai_prediction`

## Create python virtual environment
`python3 -m venv venv`
`source venv/bin/activate`

## Install python modules
`pip3 install -r requirements.txt`


## Create tables
`cd backend`
`python3 manage.py migrate`

## Create superuser
`python3 manage.py createsuperuser`

```
ユーザー名 (leave blank to use 'ubuntu'): admin
メールアドレス: admin@aiprediction.com
Password:
Password (again):
```

## Install Vue.js
`sudo npm install -g @vue/cli `

# Appendix

## Django admin site
http://127.0.0.1:8000/admin/

## Login to MySQL
`mysql -u root -p`

## Uninstall MySQL
`sudo apt-get remove --purge mysql-server* mysql-common`  
`sudo apt-get autoremove --purge`  

## Recreate data base and add django superuser
`mysql -u root -p`  
`mysql> DROP DATABASE ai_prediction;`  
`mysql> DROP CREATE DATABASE ai_prediction DEFAULT CHARACTER SET utf8 COLLATE utf8_general_ci;`  
`python3 manage.py makemigrations`  
`python3 manage.py migrate`  
`python3 manage.py createsuperuser`  

# For production

1. create .env file in `ai_prediction/backend/.env`  
rename .env.example to .env and change config parameters

1. export DJANGO_SETTINGS_MODULE  
write `export DJANGO_SETTINGS_MODULE = backend.settings.production` in ~/.bash_profile