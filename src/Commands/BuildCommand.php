<?php

namespace ClassObf\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Symfony\Component\Process\Process;

class BuildCommand extends Command {
    /**
     * The console command name and signature.
     *
     * @var string
     */
    protected $signature = 'classobf:build {--mode=production : Operating mode}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Build obfuscated CSS/HTML classes mapping and assets';

    /**
     * Execute the console command.
     *
     * @return int
     */
    public function handle(): int {
        $mode = $this->option('mode') ?: config('classobf.mode', 'production');

        $this->info("Running ClassObf build (mode: {$mode})");

        $toolPath = realpath(dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'tools' . DIRECTORY_SEPARATOR . 'obfuscate.js');

        if (! $toolPath || ! File::exists($toolPath)) {
            $this->error("Node obfuscation tool not found at: " . ($toolPath ?: 'INVALID PATH'));
            return Command::FAILURE;
        }

        $config = config('classobf', []);
        $config['mode'] = $mode;

        // Ensure mapping_path and out_dir default fallback values
        if (empty($config['mapping_path']) && function_exists('storage_path')) {
            $config['mapping_path'] = storage_path('app/class-obf-mapping.json');
        }

        if (empty($config['out_dir']) && function_exists('public_path')) {
            $config['out_dir'] = public_path('build-obf');
        }

        $jsonPayload = json_encode($config, JSON_UNESCAPED_SLASHES);

        $nodeBinary = config('classobf.node_binary', 'node');

        if (! empty($config['mock_output']) && is_array($config['mock_output'])) {
            $data = $config['mock_output'];
        } else {
            $process = new Process(
                [$nodeBinary, $toolPath, '--config', $jsonPayload],
                function_exists('base_path') ? base_path() : dirname(__DIR__, 2)
            );

            $process->setTimeout(300);
            $process->run();

            if (! $process->isSuccessful()) {
                $this->error("Node process failed with exit code: " . $process->getExitCode());
                $this->error($process->getErrorOutput() ?: $process->getOutput());
                return Command::FAILURE;
            }

            $output = $process->getOutput();
            $data = json_decode($output, true);
        }

        if (! is_array($data) || ($data['status'] ?? '') !== 'ok') {
            $this->error("Invalid JSON response from Node tool.");
            if ($output) {
                $this->line($output);
            }
            return Command::FAILURE;
        }

        $mapping = $data['mapping'] ?? [];

        // Save mapping JSON if specified
        if (! empty($config['mapping_path'])) {
            $mappingDir = dirname($config['mapping_path']);
            if (! File::exists($mappingDir)) {
                File::makeDirectory($mappingDir, 0755, true);
            }

            File::put(
                $config['mapping_path'],
                json_encode(['status' => 'ok', 'mapping' => $mapping], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
            );
        }

        // Handle publish mapping to public build if enabled
        if (! empty($config['publish_mapping_to_public']) && ! empty($config['out_dir'])) {
            if (! File::exists($config['out_dir'])) {
                File::makeDirectory($config['out_dir'], 0755, true);
            }

            File::put(
                $config['out_dir'] . DIRECTORY_SEPARATOR . 'mapping.json',
                json_encode(['mapping' => $mapping], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
            );

            File::put(
                $config['out_dir'] . DIRECTORY_SEPARATOR . 'mapping.js',
                'window.__CLASS_OBF_MAPPING__ = ' . json_encode($mapping, JSON_UNESCAPED_SLASHES) . ';'
            );
        }

        $this->info("ClassObf build completed successfully!");
        $this->table(
            ['Metric', 'Value'],
            [
                ['Scanned Files', $data['total_files'] ?? 0],
                ['Total Classes', $data['total_classes'] ?? 0],
                ['Whitelisted Classes', $data['whitelisted_count'] ?? 0],
                ['Obfuscated Classes', count($mapping)],
                ['CSS Files Transformed', $data['css_transformed'] ?? 0],
            ]
        );

        return Command::SUCCESS;
    }
}
