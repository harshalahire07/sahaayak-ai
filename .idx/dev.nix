{ pkgs, ... }: {
  # To learn more about how to use Nix to configure your environment
  # see: https://developers.google.com/idx/guides/customize-idx-env
  channel = "stable-24.11"; # or "unstable"

  # Use https://search.nixos.org/packages to find packages
  packages = [
    pkgs.nodejs_22
  ];

  # Sets environment variables in the workspace
  env = {
    # This is a placeholder for your Gemini API Key.
    # You can get one from Google AI Studio: https://aistudio.google.com/app/apikey
    VITE_GEMINI_API_KEY = "";
  };

  idx = {
    # Search for the extensions you want on https://open-vsx.org/ and use "publisher.id"
    extensions = [
      "dbaeumer.vscode-eslint"
      "bradlc.vscode-tailwindcss" # For Tailwind CSS autocompletion
    ];

    # Workspace lifecycle hooks
    workspace = {
      # Runs when a workspace is first created
      onCreate = {
        npm-install = "npm install";
        # Initialize a new Vite project with React and install dependencies
        init = ''
          # Remove existing files to avoid conflicts with vite scaffolder
          rm -rf README.md
          # Scaffold a new Vite + React project
          npm create vite@latest . -- --template react
          # Install additional dependencies
          npm install firebase react-router-dom @google/generative-ai
          npm install -D tailwindcss postcss autoprefixer
          # Initialize Tailwind CSS
          npx tailwindcss init -p
        '';
      };
    };

    # Enable previews and configure the web preview
    previews = {
      enable = true;
      previews = {
        web = {
          command = ["npm" "run" "dev" "--" "--port" "$PORT"];
          manager = "web";
        };
      };
    };
  };
}
