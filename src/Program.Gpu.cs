using System;
using System.Collections.Generic;
using Microsoft.Win32;

namespace EditorVideo
{
    public static partial class Program
    {
        /* Placas de vídeo instaladas (lidas do registro do Windows, sem componentes extras). */
        public static List<Dictionary<string, object>> GpuList()
        {
            var res = new List<Dictionary<string, object>>();
            try
            {
                using var cls = Registry.LocalMachine.OpenSubKey(@"SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}");
                if (cls == null) return res;
                foreach (var sn in cls.GetSubKeyNames())
                {
                    if (sn.Length != 4 || !int.TryParse(sn, out _)) continue;
                    using var k = cls.OpenSubKey(sn);
                    var name = k?.GetValue("DriverDesc") as string;
                    if (string.IsNullOrWhiteSpace(name)) continue;
                    var n = name.ToLowerInvariant();
                    if (n.Contains("basic") || n.Contains("remote") || n.Contains("virtual") || n.Contains("indirect")) continue;
                    long mem = 0;
                    try { var v = k.GetValue("HardwareInformation.qwMemorySize"); if (v is long l) mem = l; else if (v is byte[] b && b.Length >= 8) mem = BitConverter.ToInt64(b, 0); else if (v is int i) mem = (uint)i; } catch { }
                    string vendor = n.Contains("nvidia") || n.Contains("geforce") || n.Contains("quadro") ? "nvidia"
                        : n.Contains("intel") ? "intel"
                        : n.Contains("amd") || n.Contains("radeon") || n.Contains("ati ") ? "amd" : "other";
                    bool integ = vendor == "intel" && !n.Contains("arc ") && !n.Contains("arc(")
                        || vendor == "amd" && (n.Contains("radeon(tm) graphics") || n.Contains("radeon graphics") || n.Contains("vega") && mem < (2L << 30))
                        || (mem > 0 && mem < (1L << 30) && vendor != "nvidia");
                    res.Add(new Dictionary<string, object> { ["name"] = name.Trim(), ["vendor"] = vendor, ["integrated"] = integ, ["vramMB"] = mem / 1048576 });
                }
            }
            catch { }
            return res;
        }
    }
}
