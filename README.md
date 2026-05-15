# Payconnect QA Tools

This is a Node.js application that provides utility tools for managing and supporting Payconnect operations.

## Uses

- Node.js `child_process` used to execute `kubectl` commands.
- kubectl Commands:  
- get pod, logs, exec - cat  `(to read the switch.log comms)`

## Available Tools

- **2FA Authenticator**  
  Tool used for generating two-factor OTP codes.
    ![2FA Authenticator Screenshot](screenshots/2fa-authenticator.png)

- **Kubernetes Logs Downloader**  
  Utility for downloading logs from Rancher environments for troubleshooting and monitoring.

    ![2FA Authenticator Screenshot](screenshots/pods.png)


## Prerequisites
1. Install Node Js.
2. Install Kubectl.

## Node Js Installation
1. Download Link: https://nodejs.org/en/download
2. Verify Installation
   ```
   node --version or node -v
   ```

## Kubectl Installation
1. Open the command prompt and run 

   ```c
   curl.exe -LO "https://dl.k8s.io/release/v1.32.0/bin/windows/amd64/kubectl.exe"
   ```

2. Download the kubectl checksum file

   ```c
   curl.exe -LO "https://dl.k8s.io/v1.32.0/bin/windows/amd64/kubectl.exe.sha256"
   ```
3. Verify the checksum file

   ```c
   CertUtil -hashfile kubectl.exe SHA256
   ```
4. Verify installation.

   ```c
   kubectl version
   ```

## Project Setup

1. Open or create a new directory:

   ```bash
   mkdir <DIRECTORY> #create folder
   cd <DIRECTORY>
   ```

2. Initialize Git and clone this project:
   
   ```bash
   git init
   git clone <REPOSITORY_URL>
   cd <REPOSITORY_FOLDER>
   ```

3. Install packages:
   
   ```bash
   npm install || npm i
   ```
   
4. Setup Kube Config. Kube config files are untracked for security purposes.
    Create a directory named `kube-config/` inside the `src/` folder,. Download the kubeconfig files from your Rancher accounts, then rename them as follows:

    > Note: These configs can be downloaded or copied from your Rancher accounts. 
   
   ```bash
    kube-config/am1-aks-sbx.txt #(Payconnect Test AM1-AKS, rancher-sbx)
    kube-config/am1-aks.txt #(Payconnect RBGI Test & Sandbox AM1-ASK)
    kube-config/vm2-aks.txt #(Payconnect Sandbox & Prod VM2-AKS)
   ```

## Authenticator Setup

1. Create `account.js` file inside `'src/data/'` directory.
   
   ```bash c
   let payconnect = {
        users: [{
            username: 'payconnect-user',
            password: 'password',
            app: 'Payconnect 3',
            secret_key: 'YOUR_ACCOUNT_SECREY_KEY_HERE',
            interval: 60,
            environment: ['sbx']
        }]
    } 

    export default payconnect
   ```

## Run the project:

1. Execute this commands:
    
   ```bash
   npm run start || node ./src/server.js
   ```
   ```bash
   # OR -> Run the start.sh or start.bat files, it will execute the command above. :) 
   ```

2. Open the browser and go to:
    
   ```bash
   http://localhost:4000/ or http://127.0.0.1:4000/
   ```