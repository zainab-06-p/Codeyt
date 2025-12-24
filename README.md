# Codeyt - Offline Chat AI

A modern, offline AI chatbot application that runs entirely on your local machine without requiring internet connection for inference. Built with a sleek web interface and powered by the Qwen AI model.

## Overview

Codeyt is an offline-first chat application that leverages the power of large language models running locally on your machine. It provides a ChatGPT-like interface but operates completely offline, ensuring privacy and eliminating dependency on cloud services. The application uses `llama.cpp` for efficient model inference and serves a modern web interface.

## Key Features

✨ **Offline-First Architecture**
- Fully offline AI inference - no internet required after setup
- Complete data privacy - conversations never leave your device
- No cloud API dependencies or usage limits

🚀 **Optimized Performance**
- Uses GGUF format models for efficient inference
- Qwen model for high-quality responses
- Supports both old and new devices with optimized binaries
- Real-time token streaming for responsive chat experience

💻 **Modern Web Interface**
- Clean, intuitive chat UI with sidebar history
- Markdown rendering support with marked.js
- Responsive design that works on different screen sizes
- Real-time message streaming
- Stop generation capability for long responses

🔧 **Easy Setup & Configuration**
- Automated setup script for dependencies
- Works on Windows systems (AVX2-optimized)
- Simple one-command startup
- Clear error messages and status indicators

## System Requirements

### Minimum Requirements
- **OS**: Windows 10/11 (64-bit)
- **RAM**: 4GB (2GB for model, 2GB for system)
- **Storage**: 2-4GB free space for model file
- **CPU**: 64-bit processor (AVX2 support recommended)

### Recommended Requirements
- **RAM**: 8GB or more
- **Storage**: 5GB SSD space
- **CPU**: Modern multi-core processor with AVX2 support
- **Internet**: Required only for initial setup

## Getting Started

### Installation

#### For New Devices or First-Time Setup:

1. **Clone the repository**
   ```bash
   git clone https://github.com/zainab-06-p/Codeyt.git
   cd Codeyt
   ```

2. **Run the setup script** (PowerShell with Administrator privileges)
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   .\setup.ps1
   ```
   
   This will:
   - Download llama.cpp server binaries
   - Download the Qwen model (GGUF format)
   - Extract necessary dependencies
   - Set up the web interface assets

3. **Start the application**
   ```bash
   .\run.bat
   ```
   
   The application will:
   - Start the llama.cpp server on `http://127.0.0.1:8080`
   - Launch your default browser to the chat interface
   - Show "System Ready" when fully initialized

### For Existing Installations (Upgrade):

If you already have Codeyt installed and want to upgrade:

```powershell
.\upgrade_to_smart_coder.ps1
```

This will update core components while preserving your existing setup.

## Project Structure

```
Codeyt/
├── www/                    # Web interface (frontend)
│   ├── index.html         # Main chat UI
│   ├── app.js             # Chat logic and API communication
│   ├── style.css          # Modern UI styling
│   ├── marked.min.js      # Markdown rendering library
│   └── assets/            # Images and static files
├── bin/                   # Binary files (in .gitignore due to size)
│   ├── llama-server.exe   # Local inference engine
│   ├── model.gguf         # Qwen model weights (~2-4GB)
│   └── llama.dll          # Required dependencies
├── setup.ps1              # Automated setup script
├── run.bat                # Startup script
├── upgrade_to_smart_coder.ps1  # Upgrade script
└── README.md              # This file
```

## How It Works

1. **Backend (Local Inference)**
   - `llama.cpp` server runs locally and hosts the Qwen model
   - Handles all AI inference on your machine
   - API endpoint: `http://127.0.0.1:8080/completion`
   - Streams responses token-by-token for real-time interaction

2. **Frontend (Web Interface)**
   - Pure HTML/CSS/JavaScript web application
   - Communicates with local llama.cpp server via HTTP
   - No external dependencies or APIs
   - Stores conversation history in browser

3. **Chat Flow**
   - User enters message in the web interface
   - JavaScript sends request to local llama.cpp server
   - Server processes with Qwen model
   - Responses stream back in real-time
   - Messages displayed in chat history

## Configuration

### Performance Tuning

Edit `run.bat` to adjust performance settings:

```batch
REM Adjust these parameters based on your hardware:
REM --ctx-size: Context window (default 2048)
REM --n-gpu-layers: GPU acceleration layers (0 = CPU only)
REM --threads: Number of CPU threads (default = auto)
```

### Using Different Models

To use a different GGUF model:

1. Download model from [Hugging Face](https://huggingface.co)
2. Place it in the `bin/` folder
3. Rename to `model.gguf` or update the path in `run.bat`

## Features in Detail

### Chat Interface
- **Real-time Streaming**: See responses as they're generated
- **Stop Generation**: Cancel long-running requests with stop button
- **Markdown Support**: Responses render with proper formatting
- **Chat History**: Sidebar shows conversation history
- **Status Indicator**: Clear system status display

### Offline Capabilities
- **Zero Data Collection**: No telemetry or usage tracking
- **No Subscription**: Free, unlimited usage on your device
- **Works Offline**: Perfect for flights, remote areas, or privacy-sensitive work
- **Complete Control**: Full control over your data and model

### Model Information

**Qwen Model**
- Multilingual support
- Good reasoning capabilities
- Optimized for instruction following
- Efficient inference even on modest hardware
- Perfect balance of quality and performance

## Troubleshooting

### Port Already in Use
If port 8080 is already in use:
1. Close other applications using the port
2. Or modify `run.bat` to use a different port:
   ```batch
   --port 8081
   ```

### High Memory Usage
- Reduce context size in `run.bat`: `--ctx-size 1024`
- Close other applications
- Consider upgrading RAM for larger models

### Slow Responses
- For CPU-only systems: This is normal, reduce context size
- Update to latest `llama.cpp` version via `setup.ps1`
- Check CPU usage; other processes might be interfering

### Model Download Issues
- Ensure internet connection is stable
- Increase timeout in `setup.ps1` if needed
- Manually download model from [Hugging Face](https://huggingface.co/TheBloke/TinyLlama-1.1B-Chat-v1.0-GGUF) and place in `bin/`

## Development & Contributing

### Project Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: llama.cpp (C++)
- **Model Format**: GGUF (quantized LLMs)
- **Architecture**: Local HTTP server with web interface

### Future Enhancements
- [ ] Multi-language model support
- [ ] Persistent chat history database
- [ ] Image generation capabilities
- [ ] Advanced model configuration UI
- [ ] Linux/macOS support
- [ ] Docker containerization

## License

This project is open source. Please check the LICENSE file for details.

## Credits

- **llama.cpp**: https://github.com/ggml-org/llama.cpp
- **Qwen Model**: https://huggingface.co/Qwen/
- **Marked.js**: https://marked.js.org/

## Support

If you encounter issues:
1. Check the Troubleshooting section above
2. Review the logs output by `run.bat`
3. Ensure all setup steps completed successfully
4. Check system meets minimum requirements

## Disclaimer

This application runs AI models locally. Quality of responses depends on:
- Model size and capability
- Hardware specifications
- Input quality and clarity
- Model training data

Results may vary and should not be relied upon for critical decisions without verification.

---

**Happy Chatting!** 🚀

For the latest updates and issues, visit: https://github.com/zainab-06-p/Codeyt
