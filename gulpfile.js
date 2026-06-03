const gulp = require('gulp')
const ts = require('gulp-typescript')
const tsProject = ts.createProject('tsconfig.json')
const clean = require('gulp-clean')

// Task which would transpile typescript to javascript
gulp.task('typescript', function() {
  return tsProject.src()
    .pipe(tsProject()).js.pipe(gulp.dest('dist'))
})

gulp.task('clean-scripts', function () {
  return gulp.src('dist', {read: false})
    .pipe(clean());
});

// Task which would just create a copy of the current views directory in dist directory
gulp.task('views', function() {
  return gulp.src('./src/views/**/*.ejs')
    .pipe(gulp.dest('./dist/views'))
})

// Task which would just create a copy of the current static assets directory in dist directory
gulp.task('assets', function() {
  return gulp.src('./public/**/*', { encoding: false })
    .pipe(gulp.dest('./dist/public'))
})

// The default task which runs at start of the gulpfile.js
gulp.task('default', gulp.series('clean-scripts', 'typescript', 'views', 'assets'), () => {
  console.log('Done')
})