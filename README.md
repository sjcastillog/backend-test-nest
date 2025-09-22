
# DESARROLLO

## 1. Instalar dependencias
```
npm install
```

## 2. Comando de docker para inicializar la base de datos
```
docker run --name postgres-local -e POSTGRES_PASSWORD=postgres123 -e POSTGRES_DB=filemanagement -p 5432:5432 -d postgres:15-alpine
```

## 3. Iniciar en modo desarrollo
```npm run start:dev```

# DOCKERIZADO

## 1. Construir y ejecutar todo con Docker
```docker-compose up --build```

## 2. En segundo plano (detached)
```docker-compose up -d --build```



