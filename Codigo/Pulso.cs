using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Security.Cryptography;
using System.Windows.Forms;

[assembly: AssemblyTitle("Pulso 2")]
[assembly: AssemblyProduct("Pulso 2 - Arena 3D")]
[assembly: AssemblyVersion("2.0.0.0")]
class Pulso {
    [STAThread]
    static void Main() {
        try {
            byte[] game;
            using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Pulso.html"))
            using (var reader = new BinaryReader(stream)) {
                game = reader.ReadBytes(checked((int)stream.Length));
            }
            string hash;
            using (var sha = SHA256.Create()) {
                hash = BitConverter.ToString(sha.ComputeHash(game)).Replace("-", "").Substring(0,16);
            }
            var folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PulsoArena", hash);
            Directory.CreateDirectory(folder);
            var page = Path.Combine(folder, "Pulso.html");
            File.WriteAllBytes(page, game);
            var uri = new Uri(page).AbsoluteUri;
            var roots = new [] {Environment.SpecialFolder.ProgramFilesX86, Environment.SpecialFolder.ProgramFiles, Environment.SpecialFolder.LocalApplicationData};
            foreach (var browser in new [] {@"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe"}) {
                foreach (var root in roots) {
                    var dir = Environment.GetFolderPath(root);
                    if (String.IsNullOrEmpty(dir)) continue;
                    var exe = Path.Combine(dir, browser);
                    if (!File.Exists(exe)) continue;
                    Process.Start(new ProcessStartInfo(exe, "--app=\"" + uri + "\" --window-size=1366,810") { UseShellExecute = false });
                    return;
                }
            }
            Process.Start(new ProcessStartInfo(uri) { UseShellExecute = true });
        } catch (Exception ex) {
            MessageBox.Show("No se pudo abrir Pulso 2. Abre Pulso 2.html en Edge o Chrome.\n\n" + ex.Message, "Pulso 2", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
}
