# PowerShell script to convert CommonJS to ES6 modules

$files = @(
    "controller\lessonController.js",
    "controller\quizController.js",
    "controller\assignmentController.js",
    "controller\reviewController.js",
    "controller\dashboardController.js",
    "middleware.js\authMiddleware.js",
    "routes\lessonRoutes.js",
    "routes\quizRoutes.js",
    "routes\assignmentRoutes.js",
    "routes\reviewRoutes.js",
    "routes\dashboardRoutes.js"
)

foreach ($file in $files) {
    $content = Get-Content $file -Raw
    
    # Replace require statements
    $content = $content -replace "const pool = require\('\.\.\/config\/db'\);", "import pool from '../config/db.js';"
    $content = $content -replace "const express = require\('express'\);", "import express from 'express';"
    $content = $content -replace "const \{([^}]+)\} = require\('([^']+)'\);", 'import { $1 } from ''$2.js'';'
    $content = $content -replace "const ([a-zA-Z]+) = require\('([^']+)'\);", 'import $1 from ''$2.js'';'
    
    # Replace module.exports
    $content = $content -replace "module\.exports = \{", "export {"
    $content = $content -replace "module\.exports = ([a-zA-Z]+);", 'export default $1;'
    
    Set-Content -Path $file -Value $content
}

Write-Host "Conversion complete!"
