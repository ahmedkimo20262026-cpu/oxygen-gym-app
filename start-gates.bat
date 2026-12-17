@echo off
title Hikvision Gate Bridge
start "GateBridge" /min powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Minimized -File "%~dp0gate-bridge.ps1" %*
