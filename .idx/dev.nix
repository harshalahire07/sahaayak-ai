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
    VITE_GEMINI_API_KEY = "AIzaSyAAGjE-5IhBDKx88cD2t4pbIbXmHczBwYo";
    GEMINI_API_KEY = "AIzaSyAAGjE-5IhBDKx88cD2t4pbIbXmHczBwYo";
  };

  idx = {
    # Search for the extensions you want on https://open-vsx.org/ and use "publisher.id"
    extensions = [
      "dbaeumer.vscode-eslint"
      "bradlc.vscode-tailwindcss" # For Tailwind CSS autocompletion
    ];
  };
}
